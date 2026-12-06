import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

function loadEvolvedFeature(code) {
  const exportsObject = {}
  const injection = new Map([
    [Symbol.unscopables, undefined],
    ['exports', exportsObject],
    ['unsafeWindow', {}],
  ])
  const sandbox = new Proxy(Object.create(null), {
    has: () => true,
    get: (_, key) => {
      if (injection.has(key)) {
        return injection.get(key)
      }
      return typeof key === 'string' ? globalThis[key] : undefined
    },
    set: (_, key, value) => {
      if (!injection.has(key)) {
        injection.set(key, value)
      }
      return true
    },
  })
  const runner = new Function('window', `with (window) { return eval(${JSON.stringify(code)}) }`)
  const returned = runner(sandbox)
  const exported = Object.values(exportsObject)[0]
  return exported || returned
}

test('the feature file is a Bilibili-Evolved component', () => {
  const code = readFileSync(new URL('../feature/bahamut-danmaku.js', import.meta.url), 'utf8')
  const component = loadEvolvedFeature(code)
  assert.equal(component.name, 'bahamutDanmakuMerge')
  assert.equal(component.displayName, '巴哈姆特弹幕合并')
  assert.equal(typeof component.entry, 'function')
  assert.equal(typeof component.unload, 'function')
  assert.equal(typeof component.reload, 'function')
  assert.equal(component.options.autoLoad.defaultValue, true)
  assert.equal(component.options.prefixList.defaultValue, true)
  assert.equal(component.options.listPrefix.defaultValue, '巴哈')
  assert.equal(component.options.bindings.hidden, true)
  assert.ok(component.urlInclude.some(pattern => pattern === '//www.bilibili.com/video/'))
  assert.ok(component.urlInclude.some(pattern => pattern === '//www.bilibili.com/bangumi/play/'))
  assert.match(code, /api\.gamer\.com\.tw\/anime\/v1\/danmu\.php/)
  assert.match(code, /bahamutdm_/)
})
