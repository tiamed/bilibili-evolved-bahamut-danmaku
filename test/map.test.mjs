import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { BAHAMUT_APP_USER_AGENT } from '../src/bahamut/constants.mjs'
import {
  mapDanmakuPayload,
  mapDanmakuRow,
  mapEpisodesPayload,
  mapSearchPayload,
} from '../src/bahamut/map.mjs'
import { bahamutDanmuUrl, bahamutSearchUrl, bahamutVideoUrl, parseBahamutVideoSn } from '../src/bahamut/urls.mjs'
import { loadBahamutComments, loadBahamutEpisodes, searchBahamut } from '../src/feature/session.mjs'

const searchFixture = JSON.parse(readFileSync(new URL('./fixtures/bahamut-search.json', import.meta.url)))
const videoFixture = JSON.parse(readFileSync(new URL('./fixtures/bahamut-video.json', import.meta.url)))
const danmuFixture = JSON.parse(readFileSync(new URL('./fixtures/bahamut-danmu.json', import.meta.url)))

/**
 * Expected `{ p, m }` rows are the contract from
 * Danmaku-Anywhere/dango packages/dango-manifests/src/__tests__/bahamut.test.ts
 * (MIT, Mr-Quin). The fixtures are the same captured response shape, trimmed to the fields that mapping reads.
 */

test('search lifts video_sn and parses year and episode count from info', () => {
  assert.deepEqual(mapSearchPayload(searchFixture), [
    {
      providerIds: { videoSn: '38250' },
      indexedId: '38250',
      title: '鬼滅之刃 柱訓練篇',
      type: '动漫',
      year: 2024,
      imageUrl: 'https://p2.bahamut.com.tw/B/ACG/c/16/0000133416.JPG',
      episodeCount: 8,
    },
    {
      providerIds: { videoSn: '33295' },
      indexedId: '33295',
      title: '鬼滅之刃 刀匠村篇',
      type: '动漫',
      year: 2023,
      imageUrl: 'https://p2.bahamut.com.tw/B/ACG/c/87/0000122787.JPG',
      episodeCount: 11,
    },
  ])
})

test('episodes flattens season-grouped arrays and keeps duplicate episode numbers', () => {
  assert.deepEqual(mapEpisodesPayload(videoFixture), [
    { providerIds: { videoSn: '38250' }, indexedId: '38250', title: '第1集', episodeNumber: 1 },
    { providerIds: { videoSn: '38331' }, indexedId: '38331', title: '第2集', episodeNumber: 2 },
    { providerIds: { videoSn: '41294' }, indexedId: '41294', title: '第1集', episodeNumber: 1 },
    { providerIds: { videoSn: '41295' }, indexedId: '41295', title: '第2集', episodeNumber: 2 },
  ])
})

test('danmaku maps time/10, position mode and hex color to canonical {p, m}', () => {
  assert.deepEqual(
    mapDanmakuPayload(danmuFixture).map(({ p, m }) => ({ p, m })),
    [
      { p: '0,1,16777215,andy475713', m: '1' },
      { p: '0.2,4,16711718,FeiFei88', m: '2025／8／24' },
      { p: '5.4,5,16639293,emu9025', m: '2025/8/12簽' },
      { p: '0.4,1,16777215,efg130', m: '20250802' },
      { p: '0.8,1,16749718,star112999', m: '20240821 我來啦' },
    ],
  )
})

test('danmaku keeps the Bahamut sn for stable player ids', () => {
  const [first] = mapDanmakuPayload(danmuFixture)
  assert.equal(first.sn, '39929764')
})

test('missing color and userid fall back, and blank text is dropped', () => {
  assert.equal(mapDanmakuRow({ text: 'hi', time: 15, position: 0 }).p, '1.5,1,16777215,')
  assert.equal(mapDanmakuRow({ text: 'top', time: 10, position: '1', color: 'ffffff' }).p, '1,5,16777215,')
  assert.equal(mapDanmakuRow({ text: 'bad', time: 10, color: '#GGGGGG' }).p, '1,1,16777215,')
  assert.equal(mapDanmakuRow({ text: '', time: 10 }), null)
  assert.equal(mapDanmakuRow({ time: 10, position: 1 }), null)
  assert.equal(mapDanmakuPayload({ data: {} }).length, 0)
})

test('request URLs follow the bahamut manifest', () => {
  const search = new URL(bahamutSearchUrl('鬼滅'))
  assert.equal(search.origin + search.pathname, 'https://api.gamer.com.tw/mobile_app/anime/v1/search.php')
  assert.equal(search.searchParams.get('kw'), '鬼滅')

  const video = new URL(bahamutVideoUrl('38250'))
  assert.equal(video.origin + video.pathname, 'https://api.gamer.com.tw/anime/v1/video.php')
  assert.equal(video.searchParams.get('videoSn'), '38250')

  const danmu = new URL(bahamutDanmuUrl('38250'))
  assert.equal(danmu.origin + danmu.pathname, 'https://api.gamer.com.tw/anime/v1/danmu.php')
  assert.deepEqual([...danmu.searchParams.keys()], ['geo', 'videoSn'])
  assert.equal(danmu.searchParams.get('geo'), 'TW,HK')
  assert.equal(danmu.searchParams.get('videoSn'), '38250')
})

test('sn parser accepts a bare id or an ani.gamer URL and rejects titles', () => {
  assert.equal(parseBahamutVideoSn('38250'), '38250')
  assert.equal(parseBahamutVideoSn('sn=38331'), '38331')
  assert.equal(
    parseBahamutVideoSn('https://ani.gamer.com.tw/animeVideo.php?sn=41294#player'),
    '41294',
  )
  assert.equal(parseBahamutVideoSn('鬼滅之刃'), null)
  assert.equal(parseBahamutVideoSn('  '), null)
})

test('session fetch uses the manifest User-Agent and parses each payload', async () => {
  const calls = []
  const monkey = async ({ url, method, headers }) => {
    calls.push({ url, method, ua: headers['User-Agent'] })
    if (url.includes('search.php')) {
      return searchFixture
    }
    if (url.includes('video.php')) {
      return videoFixture
    }
    if (url.includes('danmu.php')) {
      return JSON.stringify(danmuFixture)
    }
    throw new Error(`unexpected ${url}`)
  }

  const found = await searchBahamut(monkey, '鬼滅')
  const episodes = await loadBahamutEpisodes(monkey, '38250')
  const comments = await loadBahamutComments(monkey, '38250')

  assert.equal(found[0].indexedId, '38250')
  assert.equal(episodes.length, 4)
  assert.equal(comments[2].p, '5.4,5,16639293,emu9025')
  assert.equal(calls.length, 3)
  assert.ok(calls.every(call => call.method === 'GET' && call.ua === BAHAMUT_APP_USER_AGENT))
  assert.match(calls[2].url, /danmu\.php\?/)
})
