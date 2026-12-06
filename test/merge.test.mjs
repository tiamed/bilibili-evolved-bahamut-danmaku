import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { BAHAMUT_DMID_PREFIX } from '../src/bahamut/constants.mjs'
import { mapDanmakuPayload } from '../src/bahamut/map.mjs'
import {
  bilibiliVideoKey,
  guessSearchTitle,
  readBindings,
  readEpisodeHint,
  readPlaybackIdentity,
  writeBindings,
} from '../src/bind/identity.mjs'
import { toListRow, toNativeItem, toNativeItems } from '../src/merge/native-item.mjs'
import { findListStore, injectBahamutDanmaku, purgeBahamutDanmaku } from '../src/player/inject.mjs'
import { mergeComments } from '../src/feature/session.mjs'

const danmuFixture = JSON.parse(readFileSync(new URL('./fixtures/bahamut-danmu.json', import.meta.url)))

function createPage() {
  const database = {
    dmArray: [{ dmid: 'dmmerger_keep', text: '站内合并' }],
    addList(items) {
      this.dmArray.push(...items)
    },
    remove(dmid) {
      this.dmArray = this.dmArray.filter(item => item.dmid !== dmid)
    },
  }
  const listStore = {
    tag: 'DmListStore',
    allDm: [{ dmid: 'dmmerger_keep', text: '站内合并' }],
    appendDm() {},
    setState() {},
    mpdStore: { dmStartOffset: 0 },
  }
  return {
    player: {
      __core: { subStores: { dmListStore: listStore } },
      danmaku: {
        getDanmakuX: () => ({ manager: { dataBase: database } }),
      },
    },
    database,
    listStore,
  }
}

test('native items use merger timing, mode, color, and list prefix', () => {
  const comments = mapDanmakuPayload(danmuFixture)
  const items = toNativeItems(comments, { sourceId: '38250', offsetSeconds: 0, listPrefix: '巴哈' })
  assert.deepEqual(
    items.map(item => ({
      stime: item.stime,
      mode: item.mode,
      color: item.color,
      text: item.text,
      listText: item.listText,
    })),
    [
      { stime: 0, mode: 1, color: 16777215, text: '1', listText: '【巴哈】1' },
      { stime: 200, mode: 4, color: 16711718, text: '2025／8／24', listText: '【巴哈】2025／8／24' },
      { stime: 400, mode: 1, color: 16777215, text: '20250802', listText: '【巴哈】20250802' },
      { stime: 800, mode: 1, color: 16749718, text: '20240821 我來啦', listText: '【巴哈】20240821 我來啦' },
      { stime: 5400, mode: 5, color: 16639293, text: '2025/8/12簽', listText: '【巴哈】2025/8/12簽' },
    ],
  )
  assert.equal(items[0].dmid, `${BAHAMUT_DMID_PREFIX}38250_39929764`)
  assert.equal(items[0].size, 25)
})

test('offset shifts stime and never goes below zero', () => {
  const [first, second] = mapDanmakuPayload(danmuFixture)
  const shifted = toNativeItem(second, { offsetSeconds: 1.5, sourceId: '38250' })
  const clamped = toNativeItem(first, { offsetSeconds: -3, sourceId: '38250' })
  assert.equal(shifted.stime, 1700)
  assert.equal(clamped.stime, 0)
  const plain = toNativeItem(first, { prefixList: false, sourceId: '38250' })
  assert.equal(plain.listText, plain.text)
  assert.equal(toNativeItem({ p: '1,1,16777215,', m: '   ' }, { sourceId: 'x' }), null)
})

test('list rows subtract the player danmaku start offset', () => {
  const item = toNativeItem(mapDanmakuPayload(danmuFixture)[1], { sourceId: '38250' })
  const hidden = toListRow(item, { mpdStore: { dmStartOffset: 1 } })
  const visible = toListRow(
    toNativeItem(mapDanmakuPayload(danmuFixture)[2], { sourceId: '38250' }),
    { mpdStore: { dmStartOffset: 1 } },
  )
  assert.equal(hidden, null)
  assert.equal(visible.stime, 4400)
  assert.equal(visible.text.startsWith('【巴哈】'), true)
  assert.equal(visible.rawMode, 5)
})

test('inject writes the screen and the list without removing merger danmaku', async () => {
  const page = createPage()
  const comments = mapDanmakuPayload(danmuFixture)
  const result = await mergeComments(page, comments, {
    sourceId: '38250',
    offsetSeconds: 0.5,
    listPrefix: '巴哈',
  })
  assert.equal(result.ok, true)
  assert.equal(result.count, 5)
  assert.equal(result.screen, 5)
  assert.equal(result.list, true)
  assert.equal(result.items[0].stime, 500)
  assert.equal(result.items[4].stime, 5900)
  assert.ok(page.database.dmArray.some(item => item.dmid === 'dmmerger_keep'))
  assert.ok(page.listStore.allDm.some(item => item.dmid === 'dmmerger_keep'))
  assert.equal(
    page.listStore.allDm.filter(item => String(item.dmid).startsWith(BAHAMUT_DMID_PREFIX)).length,
    5,
  )

  const again = await injectBahamutDanmaku(page, result.items)
  assert.equal(again.screen, 5)
  assert.equal(
    page.database.dmArray.filter(item => String(item.dmid).startsWith(BAHAMUT_DMID_PREFIX)).length,
    5,
  )

  const removed = purgeBahamutDanmaku(page)
  assert.ok(removed >= 5)
  assert.deepEqual(
    page.database.dmArray.map(item => item.dmid),
    ['dmmerger_keep'],
  )
  assert.deepEqual(
    page.listStore.allDm.map(item => item.dmid),
    ['dmmerger_keep'],
  )
})

test('a large batch is written in chunks and a missing database is reported', async () => {
  const page = createPage()
  const calls = []
  page.database.addList = items => {
    calls.push(items.length)
    page.database.dmArray.push(...items)
  }
  const comments = Array.from({ length: 130 }, (_, index) => ({
    p: `${index},1,16777215,user`,
    m: `c${index}`,
    sn: String(index + 1),
  }))
  const result = await mergeComments(page, comments, { sourceId: '9' })
  assert.deepEqual(calls, [120, 10])
  assert.equal(result.screen, 130)
  assert.equal(result.items[0].stime, 0)
  assert.equal(result.items[129].stime, 129000)

  const missing = await mergeComments({}, comments, { sourceId: '9' })
  assert.equal(missing.ok, false)
  assert.equal(missing.reason, 'no_db')
})

test('list store is found from the merger cache or the player core', () => {
  const cached = { allDm: [], appendDm() {} }
  assert.equal(findListStore({ __dmMergerStores: { dmListStore: cached } }), cached)
  const page = createPage()
  assert.equal(findListStore(page), page.listStore)
})

test('bilibili identity, episode hint, and saved bindings', () => {
  const identity = readPlaybackIdentity(
    { bvid: 'BV1xx411c7mD', cid: 99 },
    'https://www.bilibili.com/bangumi/play/ep123?cid=99',
  )
  assert.equal(bilibiliVideoKey(identity), 'BV1xx411c7mD@99')
  assert.equal(
    bilibiliVideoKey(readPlaybackIdentity({}, 'https://www.bilibili.com/bangumi/play/ep321')),
    'ep321',
  )
  assert.equal(readEpisodeHint(['鬼灭之刃 第03话_番剧_bilibili_哔哩哔哩', '']), 3)
  assert.equal(guessSearchTitle('第3话 鬼灭之刃_番剧_bilibili_哔哩哔哩'), '鬼灭之刃')

  const stored = writeBindings({
    'BV1xx411c7mD@99': {
      videoSn: '38250',
      title: '鬼滅之刃 柱訓練篇',
      episodeTitle: '第1集',
      episodeNumber: 1,
      offset: 1.5,
    },
    bad: { title: 'missing sn' },
  })
  assert.deepEqual(readBindings(stored), {
    'BV1xx411c7mD@99': {
      videoSn: '38250',
      title: '鬼滅之刃 柱訓練篇',
      episodeTitle: '第1集',
      episodeNumber: 1,
      offset: 1.5,
    },
  })
  assert.deepEqual(readBindings('{'), {})
})
