import { BAHAMUT_DMID_PREFIX } from '../bahamut/constants.mjs'
import { toListRow } from '../merge/native-item.mjs'

const ADD_CHUNK = 120
const LIST_CHUNK = 100

export function getPlayerCore(page) {
  const player = page?.player
  if (!player) {
    return null
  }
  let core = player.__core
  if (typeof core === 'function') {
    try {
      core = core.call(player)
    } catch {
      try {
        core = core()
      } catch {
        core = null
      }
    }
  }
  return core && typeof core === 'object' ? core : null
}

export function getDatabase(page) {
  try {
    return page?.player?.danmaku?.getDanmakuX?.()?.manager?.dataBase || null
  } catch {
    return null
  }
}

function isListStore(value) {
  return !!value && typeof value.appendDm === 'function' && Array.isArray(value.allDm)
}

/**
 * Find the native danmaku list store.
 * Prefer the store the Evolved merger already captured, then the player core.
 */
export function findListStore(page) {
  const cached = page?.__dmMergerStores?.dmListStore
  if (isListStore(cached)) {
    return cached
  }
  const player = page?.player
  if (!player) {
    return null
  }
  const seeds = []
  const core = getPlayerCore(page)
  if (core?.subStores) {
    seeds.push(core.subStores)
  }
  if (core) {
    seeds.push(core)
  }
  const observed = player.__ob__?.value
  if (observed) {
    seeds.push(observed)
  }
  seeds.push(player)

  const seen = new WeakSet()
  const queue = seeds.map(value => ({ value, depth: 0 }))
  while (queue.length) {
    const { value, depth } = queue.shift()
    if (!value || typeof value !== 'object' || seen.has(value) || depth > 6) {
      continue
    }
    seen.add(value)
    if (value.tag === 'DmListStore' && isListStore(value)) {
      return value
    }
    if (isListStore(value.dmListStore)) {
      return value.dmListStore
    }
    if (isListStore(value.danmakuStore?.dmListStore)) {
      return value.danmakuStore.dmListStore
    }
    let keys
    try {
      keys = Object.keys(value)
    } catch {
      continue
    }
    for (const key of keys) {
      if (!/store|danmaku|dm|sub|state|session/i.test(key)) {
        continue
      }
      try {
        const child = value[key]
        if (child && typeof child === 'object') {
          queue.push({ value: child, depth: depth + 1 })
        }
      } catch {
        // Some player fields throw on read.
      }
    }
  }
  return null
}

export function purgeBahamutDanmaku(page) {
  const database = getDatabase(page)
  let removed = 0
  if (database?.dmArray) {
    const gone = database.dmArray.filter(item => String(item?.dmid || '').startsWith(BAHAMUT_DMID_PREFIX))
    removed += gone.length
    for (const item of gone) {
      try {
        database.remove?.(item.dmid)
      } catch {
        // remove() is optional; the filter below still drops the row.
      }
    }
    database.dmArray = database.dmArray.filter(
      item => !String(item?.dmid || '').startsWith(BAHAMUT_DMID_PREFIX),
    )
  }
  const listStore = findListStore(page)
  if (listStore?.allDm) {
    const before = listStore.allDm.length
    const delIds = listStore.allDm
      .filter(item => String(item?.dmid || '').startsWith(BAHAMUT_DMID_PREFIX))
      .map(item => item.dmid)
    listStore.allDm = listStore.allDm.filter(
      item => !String(item?.dmid || '').startsWith(BAHAMUT_DMID_PREFIX),
    )
    removed += before - listStore.allDm.length
    if (delIds.length && typeof listStore.setState === 'function') {
      try {
        listStore.setState({
          delDmid: delIds,
          count: listStore.allDm.length,
          viewCount: listStore.allDm.length,
        })
      } catch {
        // The filtered array is already updated.
      }
    }
  }
  return removed
}

function countOnScreen(database) {
  if (!database?.dmArray) {
    return 0
  }
  return database.dmArray.filter(item => String(item?.dmid || '').startsWith(BAHAMUT_DMID_PREFIX)).length
}

async function yieldToUi() {
  await new Promise(resolve => setTimeout(resolve, 0))
}

/**
 * Write comments onto the native player and, when the list store is available, the right-hand list.
 * Existing Bahamut rows are replaced. Other danmaku, including Evolved merger rows, are left in place.
 */
export async function injectBahamutDanmaku(page, items) {
  const database = getDatabase(page)
  if (!database || typeof database.addList !== 'function') {
    return {
      ok: false,
      reason: 'no_db',
      count: items?.length || 0,
      screen: 0,
      list: false,
    }
  }
  purgeBahamutDanmaku(page)
  const fresh = (items || []).filter(item => item?.dmid)
  if (!fresh.length) {
    return { ok: true, reason: null, count: 0, screen: 0, list: !!findListStore(page) }
  }

  try {
    for (let index = 0; index < fresh.length; index += ADD_CHUNK) {
      database.addList(fresh.slice(index, index + ADD_CHUNK))
      if (fresh.length > ADD_CHUNK) {
        await yieldToUi()
      }
    }
  } catch {
    return {
      ok: false,
      reason: 'addList_error',
      count: fresh.length,
      screen: countOnScreen(database),
      list: false,
    }
  }

  const listStore = findListStore(page)
  let list = false
  if (listStore?.allDm) {
    const existing = new Set(listStore.allDm.map(item => String(item.dmid)))
    const rows = []
    for (const item of fresh) {
      if (existing.has(String(item.dmid))) {
        continue
      }
      const row = toListRow(item, listStore)
      if (!row) {
        continue
      }
      rows.push(row)
      existing.add(String(item.dmid))
    }
    for (let index = 0; index < rows.length; index += LIST_CHUNK) {
      listStore.allDm.push(...rows.slice(index, index + LIST_CHUNK))
    }
    if (typeof listStore.setState === 'function') {
      try {
        listStore.setState({
          count: listStore.allDm.length,
          viewCount: listStore.allDm.length,
        })
      } catch {
        // Rows are already on allDm.
      }
    }
    list = rows.length > 0 || fresh.length === 0
  }

  const screen = countOnScreen(database)
  const ok = screen > 0 || list
  return {
    ok,
    reason: ok ? (screen > 0 && !list ? 'list_only_failed' : null) : 'inject_failed',
    count: fresh.length,
    screen,
    list,
  }
}
