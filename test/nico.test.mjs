import test from 'node:test'
import assert from 'node:assert/strict'
import { nicoId, loadNicoComments, mapThreads } from '../src/nico/comments.mjs'
import { translateComments } from '../src/nico/translate.mjs'
import { normalizeBinding } from '../src/bind/identity.mjs'
import { toNativeItems } from '../src/merge/native-item.mjs'

test('Nico URLs and bindings keep numeric Bahamut sn separate', () => {
  assert.equal(nicoId('https://www.nicovideo.jp/watch/so47136832?from=0'), 'so47136832')
  assert.equal(nicoId('sm123'), 'sm123')
  assert.equal(nicoId('38250'), null)
  assert.equal(nicoId('https://nico.ms/123'), '123')
  assert.equal(normalizeBinding({ videoSn: 'nico-so47136832' }).videoSn, 'nico-so47136832')
})

test('watch metadata drives the comment POST and native timing', async () => {
  const nvComment = { server: 'https://public.nvcomment.nicovideo.jp', threadKey: 'key', params: { targets: [] } }
  const watch = { data: { response: { $watchV4: { data: { comment: { nvComment } } } } } }
  const rows = await loadNicoComments(async request => {
    if (request.method === 'GET') {
      return `<meta name="server-response" content="${JSON.stringify(watch).replaceAll('"', '&quot;')}">`
    }
    assert.equal(request.url, nvComment.server + '/v1/threads')
    assert.deepEqual(JSON.parse(request.data), { params: nvComment.params, threadKey: 'key', additionals: {} })
    const comment = { id: '123', body: 'コメント', commands: ['ue', 'black'], vposMs: 5940 }
    return { data: { threads: [{ comments: [comment, comment] }] } }
  }, 'so47136832')
  const items = toNativeItems(rows, { offsetSeconds: -1, listPrefix: 'Nico' })
  assert.equal(items.length, 1)
  assert.equal(items[0].stime, 4940)
  assert.equal(items[0].color, 0)
  assert.equal(items[0].mode, 5)
  assert.equal(items[0].listText, '【Nico】コメント')
  assert.deepEqual(mapThreads([]), [])
})

const rows = [{ m: '猫', sn: 1 }, { m: '犬', sn: 2 }, { m: '猫', sn: 3 }]
const noop = () => false
test('AI translates unique bodies and keeps IDs and original rows', async () => {
  const result = await translateComments(rows, { generate: async () => '["猫咪","小狗"]' }, noop, noop)
  assert.deepEqual(result.rows.map(r => r.m), ['猫咪', '小狗', '猫咪'])
  assert.equal(result.rows[2].sn, 3)
  assert.equal(rows[1].m, '犬')
})
test('mismatched or failed responses preserve originals', async () => {
  for (const generate of [async () => '["错位"]', async () => { throw Error() }]) {
    const result = await translateComments(rows, { generate }, noop, noop)
    assert.equal(result.missing, 2)
    assert.deepEqual(result.rows, rows)
  }
})
test('video change stops subsequent AI batches', async () => {
  let calls = 0
  await translateComments(Array.from({ length: 65 }, (_, i) => ({ m: String(i) })),
    { generate: async () => { calls++; return '[]' } }, () => calls > 0, noop)
  assert.equal(calls, 1)
})
