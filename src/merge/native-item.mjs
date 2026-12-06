import { BAHAMUT_DMID_PREFIX, DEFAULT_FONT_SIZE, DEFAULT_LIST_PREFIX } from '../bahamut/constants.mjs'

/**
 * Convert a canonical Bahamut comment into the native item Bilibili-Evolved's
 * danmaku merger writes through `player.danmaku.getDanmakuX().manager.dataBase.addList`.
 *
 * Screen `text` stays the original comment. `listText` gets a `【前缀】` marker,
 * which is how the merger shows source on the right-hand list only.
 * `stime` is milliseconds on the player timeline, after the user offset.
 */
export function toNativeItem(comment, options = {}) {
  const text = String(comment?.m ?? '')
  if (!text.trim()) {
    return null
  }
  const parts = String(comment?.p ?? '').split(',')
  const baseSeconds = Number(parts[0])
  if (!Number.isFinite(baseSeconds)) {
    return null
  }
  const offsetSeconds = Number(options.offsetSeconds) || 0
  const seconds = Math.max(0, baseSeconds + offsetSeconds)
  const mode = Number(parts[1]) || 1
  const color = Number(parts[2])
  const fontSize = Number(options.fontSize) || DEFAULT_FONT_SIZE
  const prefix = String(options.listPrefix || DEFAULT_LIST_PREFIX)
  const sourceId = String(options.sourceId || 'src')
    .replace(/[^\w-]/g, '_')
    .slice(0, 32)
  const rawId = String(comment.sn || `${Math.round(seconds * 1000)}_${text.length}`)
    .replace(/[^\w.-]/g, '_')
    .slice(0, 48)
  return {
    stime: Math.round(seconds * 1000),
    mode,
    size: fontSize,
    color: Number.isFinite(color) ? color : 16777215,
    text,
    listText: options.prefixList === false ? text : `【${prefix}】${text}`,
    date: Math.floor(Date.now() / 1000),
    weight: 10,
    pool: 0,
    dmid: `${BAHAMUT_DMID_PREFIX}${sourceId}_${rawId}`,
    attr: 0,
    animation: '',
    colorful: 0,
    oid: 0,
    dmFrom: 0,
    isRealTime: false,
  }
}

export function toNativeItems(comments, options = {}) {
  const items = []
  for (const comment of comments || []) {
    const item = toNativeItem(comment, options)
    if (item) {
      items.push(item)
    }
  }
  items.sort((a, b) => a.stime - b.stime || String(a.dmid).localeCompare(String(b.dmid)))
  return items
}

/**
 * Right-hand list row. `stime` is shifted by the player's danmaku start offset,
 * same as the Evolved merger, so list time matches the screen after an opening trim.
 */
export function toListRow(item, listStore) {
  const offsetMs = (Number(listStore?.mpdStore?.dmStartOffset) || 0) * 1000
  if (item.stime < offsetMs) {
    return null
  }
  return {
    stime: item.stime - offsetMs,
    mode: item.mode,
    size: item.size,
    color: item.color,
    text: item.listText || item.text,
    date: item.date,
    weight: item.weight,
    pool: item.pool,
    dmid: item.dmid,
    attr: item.attr,
    animation: item.animation || '',
    colorful: item.colorful || 0,
    oid: item.oid || 0,
    dmFrom: item.dmFrom || 0,
    isRealTime: !!item.isRealTime,
    rawMode: item.mode,
    id_str: String(item.dmid),
    uhash: '',
    uname: '',
    border: false,
    borderColor: 6750207,
    isHighLike: false,
    isMine: false,
    prefix: null,
    suffix: null,
  }
}
