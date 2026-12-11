import assert from 'node:assert/strict'
import test from 'node:test'
import { toTraditional } from '../src/chinese/to-traditional.mjs'
import { bahamutSearchQueries, searchBahamut } from '../src/feature/session.mjs'

test('simplified anime titles become the traditional forms Bahamut uses', () => {
  assert.equal(toTraditional('鬼灭之刃'), '鬼滅之刃')
  assert.equal(toTraditional('进击的巨人'), '進擊的巨人')
  assert.equal(toTraditional('咒术回战'), '咒術迴戰')
  assert.equal(toTraditional('干物妹小埋'), '乾物妹小埋')
  assert.equal(toTraditional('葬送的芙莉莲'), '葬送的芙莉蓮')
  assert.equal(toTraditional('间谍过家家'), '間諜過家家')
  assert.equal(toTraditional('我的英雄学院'), '我的英雄學院')
  assert.equal(toTraditional('电锯人'), '電鋸人')
  assert.equal(toTraditional('链锯人'), '鏈鋸人')
  assert.equal(toTraditional('海贼王'), '海賊王')
  assert.equal(toTraditional('钢之炼金术师'), '鋼之鍊金術師')
})

test('already traditional text and latin stay unchanged', () => {
  assert.equal(toTraditional('鬼滅之刃'), '鬼滅之刃')
  assert.equal(toTraditional('Re:从零开始的异世界生活'), 'Re:從零開始的異世界生活')
  assert.equal(toTraditional('  鬼灭之刃  '), '  鬼滅之刃  ')
})

test('ambiguous characters keep the title-specific traditional form', () => {
  assert.equal(toTraditional('皇后'), '皇后')
  assert.equal(toTraditional('后宫'), '後宮')
  assert.equal(toTraditional('头发'), '頭髮')
  assert.equal(toTraditional('发现'), '發現')
  assert.equal(toTraditional('只狼'), '隻狼')
  assert.equal(toTraditional('拉面'), '拉麵')
  assert.equal(toTraditional('轻松'), '輕鬆')
  assert.equal(toTraditional('分钟'), '分鐘')
})

test('search sends the traditional keyword and retries the original only when needed', async () => {
  assert.deepEqual(bahamutSearchQueries('鬼灭之刃'), ['鬼滅之刃', '鬼灭之刃'])
  assert.deepEqual(bahamutSearchQueries('  鬼滅之刃  '), ['鬼滅之刃'])
  assert.deepEqual(bahamutSearchQueries(''), [])

  const calls = []
  const monkey = async ({ url }) => {
    calls.push(new URL(url).searchParams.get('kw'))
    if (calls.at(-1) === '鬼滅之刃') {
      return { anime: [] }
    }
    return {
      anime: [{ video_sn: 1, title: '鬼灭之刃', info: '' }],
    }
  }
  const found = await searchBahamut(monkey, '鬼灭之刃')
  assert.deepEqual(calls, ['鬼滅之刃', '鬼灭之刃'])
  assert.equal(found[0].title, '鬼灭之刃')

  const once = []
  await searchBahamut(async ({ url }) => {
    once.push(new URL(url).searchParams.get('kw'))
    return { anime: [{ video_sn: 38250, title: '鬼滅之刃', info: '年份：2019 共 26 集' }] }
  }, '鬼灭之刃')
  assert.deepEqual(once, ['鬼滅之刃'])
})
