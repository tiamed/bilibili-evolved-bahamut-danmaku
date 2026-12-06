import assert from 'node:assert/strict'
import test from 'node:test'
import { placeToggle } from '../src/feature/panel.mjs'

function createElement(className) {
  const node = {
    className,
    children: [],
    parentElement: null,
    ownerDocument: null,
    rect: { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 },
    classList: null,
    get lastElementChild() {
      return this.children[this.children.length - 1] || null
    },
    append(child) {
      if (child.parentElement) {
        child.parentElement.children = child.parentElement.children.filter(item => item !== child)
      }
      child.parentElement = this
      this.children.push(child)
    },
    closest(selector) {
      const parts = selector.split(',').map(part => part.trim())
      let current = this
      while (current) {
        if (parts.some(part => matches(current, part))) {
          return current
        }
        current = current.parentElement
      }
      return null
    },
    getBoundingClientRect() {
      return this.rect
    },
  }
  const names = new Set(className.split(/\s+/).filter(Boolean))
  node.classList = {
    add(...extra) {
      extra.forEach(name => names.add(name))
      node.className = [...names].join(' ')
    },
    remove(...extra) {
      extra.forEach(name => names.delete(name))
      node.className = [...names].join(' ')
    },
    contains(name) {
      return names.has(name)
    },
  }
  return node
}

function matches(node, selector) {
  const classes = selector
    .split(/\s+/)
    .flatMap(part => part.split('.').filter(Boolean))
  if (selector.includes(' ')) {
    const chunks = selector.split(/\s+/)
    const own = chunks[chunks.length - 1]
    if (!matches(node, own)) {
      return false
    }
    const ancestorSelector = chunks.slice(0, -1).join(' ')
    let parent = node.parentElement
    while (parent) {
      if (matches(parent, ancestorSelector)) {
        return true
      }
      parent = parent.parentElement
    }
    return false
  }
  return classes.every(name => node.classList.contains(name))
}

function query(root, selectorList) {
  const selectors = selectorList.split(',').map(part => part.trim())
  const walk = node => {
    for (const selector of selectors) {
      if (matches(node, selector)) {
        return node
      }
    }
    for (const child of node.children) {
      const found = walk(child)
      if (found) {
        return found
      }
    }
    return null
  }
  return walk(root)
}

function documentFrom(root) {
  return {
    body: root,
    querySelector: selector => query(root, selector),
  }
}

test('video toolbar button is appended after the favorite group, not onto 收藏', () => {
  const row = createElement('video-toolbar-left')
  const like = createElement('video-toolbar-left-item video-like')
  const favorite = createElement('video-toolbar-left-item video-fav')
  const share = createElement('video-toolbar-left-item video-share')
  row.append(like)
  row.append(favorite)
  row.append(share)
  const page = createElement('page')
  page.append(row)
  const button = createElement('')
  button.ownerDocument = documentFrom(page)
  const root = documentFrom(page)

  assert.equal(placeToggle(root, button), true)
  assert.equal(row.lastElementChild, button)
  assert.equal(button.parentElement, row)
  assert.equal(row.children.indexOf(favorite) < row.children.indexOf(share), true)
  assert.equal(row.children.indexOf(share) < row.children.indexOf(button), true)
  assert.ok(button.classList.contains('be-bahamut-toolbar-item'))
  assert.equal(button.classList.contains('be-bahamut-floating'), false)
})

test('bangumi toolbar button stays at the end of toolbar-left', () => {
  const toolbar = createElement('toolbar')
  const row = createElement('toolbar-left')
  const favorite = createElement('favorite')
  const share = createElement('share')
  row.append(favorite)
  row.append(share)
  toolbar.append(row)
  const page = createElement('page')
  page.append(toolbar)
  const button = createElement('')

  assert.equal(placeToggle(documentFrom(page), button), true)
  assert.equal(button.parentElement, row)
  assert.equal(row.children.indexOf(button) > row.children.indexOf(favorite), true)
  assert.notEqual(favorite.children?.includes?.(button), true)
})

test('a button that still intersects 收藏 moves to the right toolbar', () => {
  const row = createElement('video-toolbar-left')
  const favorite = createElement('video-toolbar-left-item video-fav')
  favorite.rect = { left: 0, top: 0, right: 80, bottom: 40, width: 80, height: 40 }
  row.append(favorite)
  const right = createElement('video-toolbar-right')
  const page = createElement('page')
  page.append(row)
  page.append(right)
  const button = createElement('')
  button.rect = { left: 40, top: 0, right: 120, bottom: 40, width: 80, height: 40 }

  placeToggle(documentFrom(page), button)
  assert.equal(button.parentElement, right)

  placeToggle(documentFrom(page), button)
  assert.equal(button.parentElement, right)
})
