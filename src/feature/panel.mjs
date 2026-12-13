const STYLE_ID = 'be-bahamut-danmaku-style'

/**
 * Visuals follow Bilibili-Evolved's popup/card mixin and VButton / TextBox:
 * light surfaces stay #fff / #8882, dark surfaces read --be-color-*,
 * and accent states read --theme-color*. Those variables track the user's palette.
 */
const CSS = `
#be-bahamut-danmaku-button.be-bahamut-toolbar-item {
  position: static;
  float: none;
  flex: 0 0 auto;
  align-self: center;
  box-sizing: border-box;
  width: auto !important;
  height: auto !important;
  min-width: 0;
  margin: 0 0 0 20px !important;
  padding: 0;
  border: 0;
  background: transparent;
  background-image: none !important;
  box-shadow: none;
  color: var(--be-color-text-content, var(--text2, #61666d));
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.2;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  z-index: auto;
  vertical-align: middle;
}
#be-bahamut-danmaku-button.be-bahamut-toolbar-item svg {
  width: 22px;
  height: 22px;
  flex: 0 0 auto;
}
#be-bahamut-danmaku-button.be-bahamut-toolbar-item:hover,
#be-bahamut-danmaku-button.be-bahamut-toolbar-item:focus-visible {
  color: var(--theme-color);
}
@media (max-width: 1340px), (max-height: 750px) {
  #be-bahamut-danmaku-button.be-bahamut-toolbar-item {
    margin-left: 12px !important;
  }
  #be-bahamut-danmaku-button.be-bahamut-toolbar-item .be-bahamut-toolbar-text {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
}
#be-bahamut-danmaku-button.be-bahamut-floating {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 30;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0 !important;
  padding: 4px 10px;
  border-radius: 4px;
  background: #fff;
  color: black;
  box-shadow: 0 0 0 1px #8884, 0 4px 12px 0 rgba(0, 0, 0, 0.05);
}
#be-bahamut-danmaku-button.be-bahamut-floating svg {
  width: 22px;
  height: 22px;
}
body.dark #be-bahamut-danmaku-button.be-bahamut-floating {
  background: var(--be-color-button-bg, #333);
  color: var(--be-color-text-title, #eee);
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.2);
}
#be-bahamut-danmaku-panel {
  position: fixed;
  top: 72px;
  right: 16px;
  z-index: 100003;
  box-sizing: border-box;
  width: min(380px, calc(100vw - 24px));
  max-height: min(78vh, 720px);
  overflow: auto;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #8882;
  background: #fff;
  color: black;
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.05);
  font-size: 13px;
  line-height: 1.45;
}
body.dark #be-bahamut-danmaku-panel {
  background: var(--be-color-popup-bg, #222);
  color: var(--be-color-text-title, #eee);
  border-color: var(--be-color-card-border, #333);
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.2);
}
#be-bahamut-danmaku-panel[hidden] { display: none !important; }
#be-bahamut-danmaku-panel * { box-sizing: border-box; }
#be-bahamut-danmaku-panel header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
#be-bahamut-danmaku-panel h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: inherit;
}
#be-bahamut-danmaku-panel .be-bahamut-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
}
#be-bahamut-danmaku-panel .be-button {
  outline: none;
  line-height: normal;
  border: none;
  border-radius: 4px;
  padding: 4px 8px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font: inherit;
  color: black;
  background: #8882;
  transition: background-color 0.2s ease-out, box-shadow 0.2s ease-out;
}
body.dark #be-bahamut-danmaku-panel .be-button {
  color: var(--be-color-text-title, #eee);
}
#be-bahamut-danmaku-panel .be-button.light {
  background: #fff;
  box-shadow: 0 0 0 1px #8884;
}
body.dark #be-bahamut-danmaku-panel .be-button.light {
  background: var(--be-color-button-bg, #333);
}
#be-bahamut-danmaku-panel .be-button.primary {
  background: var(--theme-color-80);
  color: var(--foreground-color);
  box-shadow: 0 0 0 1px var(--theme-color-80);
}
#be-bahamut-danmaku-panel .be-button.transparent {
  background: transparent;
  box-shadow: none;
}
#be-bahamut-danmaku-panel .be-button:hover,
#be-bahamut-danmaku-panel .be-button:focus-visible {
  background: #8884;
}
#be-bahamut-danmaku-panel .be-button.light:hover,
#be-bahamut-danmaku-panel .be-button.light:focus-visible {
  background: #fff;
  box-shadow: 0 0 0 1px var(--theme-color);
}
body.dark #be-bahamut-danmaku-panel .be-button.light:hover,
body.dark #be-bahamut-danmaku-panel .be-button.light:focus-visible {
  background: var(--be-color-button-bg, #333);
}
#be-bahamut-danmaku-panel .be-button.primary:hover,
#be-bahamut-danmaku-panel .be-button.primary:focus-visible {
  background: var(--theme-color);
  box-shadow: 0 0 0 1px var(--theme-color);
}
#be-bahamut-danmaku-panel .be-button:focus-visible {
  box-shadow: 0 0 0 1px var(--theme-color), 0 0 0 3px var(--theme-color-20);
}
#be-bahamut-danmaku-panel .be-textbox {
  display: flex;
  flex: 1 1 120px;
  min-width: 0;
  margin-top: 4px;
  border-radius: 4px;
  box-shadow: 0 0 0 1px #8884, 0 0 0 0 var(--theme-color-20);
}
#be-bahamut-danmaku-panel .be-textbox:focus-within {
  box-shadow: 0 0 0 1px var(--theme-color), 0 0 0 3px var(--theme-color-20);
}
#be-bahamut-danmaku-panel .be-textbox input {
  width: 100%;
  margin: 0;
  padding: 4px 6px;
  border: none;
  border-radius: 4px;
  outline: none;
  background: transparent;
  color: black;
  font: inherit;
  font-size: inherit;
}
body.dark #be-bahamut-danmaku-panel .be-textbox input {
  color: var(--be-color-text-content, #eee);
}
#be-bahamut-danmaku-panel .be-textbox input::placeholder {
  color: var(--be-color-text-placeholder, #888);
}
#be-bahamut-danmaku-panel .be-bahamut-check {
  gap: 6px;
  cursor: pointer;
}
#be-bahamut-danmaku-panel .be-bahamut-check input {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--theme-color);
}
#be-bahamut-danmaku-panel .be-bahamut-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 8px 0;
  /* Room for the 1px ring and the 3px focus ring. Overflow clips at the padding edge. */
  padding-block: 4px;
  padding-inline: 4px;
  max-height: 180px;
  overflow: auto;
}
#be-bahamut-danmaku-panel .be-bahamut-list .be-button {
  justify-content: flex-start;
  text-align: left;
  width: 100%;
}
#be-bahamut-danmaku-panel .be-bahamut-list .be-button[aria-pressed="true"] {
  background: var(--theme-color-20);
  color: var(--theme-color);
  box-shadow: 0 0 0 1px var(--theme-color);
}
#be-bahamut-danmaku-panel .be-bahamut-status {
  min-height: 1.4em;
  margin: 8px 0 0;
  color: var(--be-color-text-content, #61666d);
  white-space: pre-wrap;
}
#be-bahamut-danmaku-panel .be-bahamut-key {
  margin: 0 0 8px;
  color: var(--be-color-text-content, #61666d);
  word-break: break-all;
}
`

function button(document, label, action, type = 'light') {
  const element = document.createElement('button')
  element.type = 'button'
  element.className = `be-button ${type}`
  element.dataset.action = action
  element.textContent = label
  return element
}

function field(document, input) {
  const wrap = document.createElement('div')
  wrap.className = 'be-textbox'
  wrap.append(input)
  return wrap
}

function toolbarIcon(document) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('fill', 'currentColor')
  path.setAttribute('d', 'M4 4.5h16a1 1 0 0 1 1 1v9.2a1 1 0 0 1-1 1H8.2L4.6 19.2A.8.8 0 0 1 3.3 18.5V5.5a1 1 0 0 1 1-1z')
  svg.append(path)
  return svg
}

export function mountPanel(document, handlers) {
  const previousStyle = document.getElementById(STYLE_ID)
  previousStyle?.remove()
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = CSS
  document.head.append(style)

  const toggle = document.createElement('button')
  toggle.id = 'be-bahamut-danmaku-button'
  toggle.type = 'button'
  toggle.className = 'be-bahamut-toolbar-item video-toolbar-left-item'
  toggle.title = '合并巴哈姆特弹幕'
  const toggleText = document.createElement('span')
  toggleText.className = 'be-bahamut-toolbar-text'
  toggleText.textContent = '巴哈弹幕'
  toggle.append(toolbarIcon(document), toggleText)

  const panel = document.createElement('section')
  panel.id = 'be-bahamut-danmaku-panel'
  panel.hidden = true
  panel.setAttribute('role', 'dialog')
  panel.setAttribute('aria-label', '巴哈姆特弹幕')

  const header = document.createElement('header')
  const title = document.createElement('h2')
  title.textContent = '巴哈姆特 / Niconico 弹幕'
  header.append(title, button(document, '关闭', 'close', 'transparent'))

  const keyLine = document.createElement('p')
  keyLine.className = 'be-bahamut-key'

  const queryLabel = document.createElement('label')
  queryLabel.textContent = '来源'
  const query = document.createElement('input')
  query.type = 'text'
  query.dataset.field = 'query'
  query.placeholder = '巴哈标题 / sn 或 Niconico 链接 / ID'
  queryLabel.append(field(document, query))

  const searchRow = document.createElement('div')
  searchRow.className = 'be-bahamut-row'
  searchRow.append(button(document, '填入当前标题', 'fill-title'), button(document, '搜索 / 解析', 'search'))

  const series = document.createElement('div')
  series.className = 'be-bahamut-list'
  series.dataset.slot = 'series'
  const episodes = document.createElement('div')
  episodes.className = 'be-bahamut-list'
  episodes.dataset.slot = 'episodes'

  const offsetLabel = document.createElement('label')
  offsetLabel.textContent = '时间偏移（秒，正数延后）'
  const offset = document.createElement('input')
  offset.type = 'number'
  offset.step = '0.1'
  offset.value = '0'
  offset.dataset.field = 'offset'
  offsetLabel.append(field(document, offset))

  const rememberLabel = document.createElement('label')
  rememberLabel.className = 'be-bahamut-row be-bahamut-check'
  const remember = document.createElement('input')
  remember.type = 'checkbox'
  remember.dataset.field = 'remember'
  remember.checked = true
  remember.addEventListener('change', () => handlers.remember?.())
  rememberLabel.append(remember, document.createTextNode('记住并在下次自动合并'))

  const translation = document.createElement('label')
  translation.style.display = 'none'
  translation.textContent = '手动合并时将弹幕正文发送给所选模型译成简体中文（可能收费）'
  const model = document.createElement('select')
  model.style.maxWidth = '100%'
  translation.append(model)

  const actionRow = document.createElement('div')
  actionRow.className = 'be-bahamut-row'
  actionRow.append(
    button(document, '按当前话数选择', 'match-episode'),
    button(document, '合并到当前视频', 'merge', 'primary'),
    button(document, '清除导入弹幕', 'clear'),
  )

  const status = document.createElement('p')
  status.className = 'be-bahamut-status'

  panel.append(header, keyLine, queryLabel, searchRow, series, episodes, offsetLabel, rememberLabel, translation, actionRow, status)
  document.body.append(toggle, panel)

  const onClick = event => {
    const target = event.target?.closest?.('[data-action]')
    if (!target || !panel.contains(target) && target !== toggle) {
      return
    }
    const action = target.dataset.action
    if (action === 'close') {
      panel.hidden = true
      return
    }
    handlers[action]?.(target)
  }
  const onToggle = () => {
    panel.hidden = !panel.hidden
    if (!panel.hidden) {
      query.focus()
    }
  }
  const onKeydown = event => {
    if (event.key === 'Escape' && !panel.hidden) {
      panel.hidden = true
    }
    if (event.key === 'Enter' && event.target === query && !event.isComposing) {
      event.preventDefault()
      handlers.search?.()
    }
  }
  toggle.addEventListener('click', onToggle)
  panel.addEventListener('click', onClick)
  document.addEventListener('keydown', onKeydown)

  function fillList(container, items, render) {
    container.replaceChildren()
    for (const item of items) {
      container.append(render(item))
    }
  }

  return {
    toggle,
    showNico(enabled) {
      translation.hidden = !enabled
      translation.style.display = enabled ? 'block' : 'none'
      model.replaceChildren()
      if (!enabled) return
      const providers = handlers.providers()
      const original = document.createElement('option')
      original.value = ''
      original.textContent = providers.length ? '保留日文原文' : '仅原文（请更新脚本并配置 AI 模型）'
      model.append(original)
      for (const provider of providers) {
        const option = document.createElement('option')
        option.value = provider.id
        option.textContent = provider.displayName
        model.append(option)
      }
    },
    model: () => model.value,
    setStatus(text) {
      status.textContent = text || ''
    },
    setKey(text) {
      keyLine.textContent = text || ''
    },
    setQuery(text) {
      query.value = text || ''
    },
    query() {
      return query.value
    },
    setOffset(value) {
      offset.value = String(value ?? 0)
    },
    offset() {
      const value = Number(offset.value)
      return Number.isFinite(value) ? value : 0
    },
    setRemember(checked) {
      remember.checked = !!checked
    },
    remember() {
      return remember.checked
    },
    setSeries(items) {
      fillList(series, items, item => {
        const element = document.createElement('button')
        element.type = 'button'
        element.className = 'be-button light'
        element.dataset.action = 'pick-series'
        element.dataset.sn = item.indexedId
        element.textContent = [item.title, item.year, item.episodeCount ? `共${item.episodeCount}集` : '']
          .filter(Boolean)
          .join(' · ')
        return element
      })
    },
    setEpisodes(items, selectedSn) {
      const counts = new Map()
      for (const item of items) {
        const key = item.episodeNumber ?? item.title
        counts.set(key, (counts.get(key) || 0) + 1)
      }
      fillList(episodes, items, item => {
        const element = document.createElement('button')
        element.type = 'button'
        element.className = 'be-button light'
        element.dataset.action = 'pick-episode'
        element.dataset.sn = item.indexedId
        const duplicated = (counts.get(item.episodeNumber ?? item.title) || 0) > 1
        element.textContent = `${item.title} · sn ${item.indexedId}${duplicated ? '（同集数多版本）' : ''}`
        element.setAttribute('aria-pressed', item.indexedId === selectedSn ? 'true' : 'false')
        return element
      })
    },
    markEpisode(selectedSn) {
      for (const element of episodes.querySelectorAll('button')) {
        element.setAttribute('aria-pressed', element.dataset.sn === selectedSn ? 'true' : 'false')
      }
    },
    open() {
      panel.hidden = false
    },
    destroy() {
      toggle.removeEventListener('click', onToggle)
      panel.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKeydown)
      toggle.remove()
      panel.remove()
      style.remove()
    },
  }
}

const FAVORITE_SELECTOR = [
  '.video-toolbar-left-item.video-fav',
  '.video-toolbar .ops .collect',
  '.video-toolbar-v1 .toolbar-left .collect',
  '.toolbar .toolbar-left .collect',
  '.toolbar .toolbar-left .favorite',
].join(', ')

const TOOLBAR_ROW_SELECTOR = [
  '.video-toolbar-left',
  '.video-toolbar .ops',
  '.video-toolbar-v1 .toolbar-left',
  '.toolbar .toolbar-left',
].join(', ')

const RIGHT_TOOLBAR_SELECTOR = [
  '.video-toolbar-right',
  '.video-toolbar-v1 .toolbar-right',
  '.toolbar .toolbar-right',
].join(', ')

const PLAYER_SELECTOR = '#bilibili-player, .bpx-player-container, #playerWrap'

function intersects(a, b) {
  if (!a || !b || typeof a.getBoundingClientRect !== 'function') {
    return false
  }
  const left = a.getBoundingClientRect()
  const right = b.getBoundingClientRect()
  if (left.width === 0 || left.height === 0 || right.width === 0 || right.height === 0) {
    return false
  }
  return left.left < right.right && left.right > right.left && left.top < right.bottom && left.bottom > right.top
}

/**
 * Keep the entry off 收藏. Evolved's addVideoActionButton inserts beside the
 * favorite control; on the current video and bangumi bars that slot is the
 * favorite item itself. Append to the end of the same action row instead,
 * and leave the row if the button still intersects 收藏.
 */
export function placeToggle(document, toggle) {
  const favorite = document.querySelector(FAVORITE_SELECTOR)
  const row = favorite?.closest?.(TOOLBAR_ROW_SELECTOR) || document.querySelector(TOOLBAR_ROW_SELECTOR)
  if (!row) {
    toggle.classList.add('be-bahamut-floating')
    toggle.classList.remove('be-bahamut-toolbar-item', 'video-toolbar-left-item')
    const player = document.querySelector(PLAYER_SELECTOR)
    const host = player || document.body
    if (toggle.parentElement !== host) {
      host.append(toggle)
    }
    return false
  }

  const right = document.querySelector(RIGHT_TOOLBAR_SELECTOR)
  toggle.classList.remove('be-bahamut-floating')
  toggle.classList.add('be-bahamut-toolbar-item', 'video-toolbar-left-item')
  const parkedOnRight = right && right !== row && toggle.parentElement === right
  const host = parkedOnRight ? right : row
  if (host.lastElementChild !== toggle) {
    host.append(toggle)
  }
  if (!parkedOnRight && favorite && intersects(toggle, favorite) && right && right !== row) {
    right.append(toggle)
  }
  return true
}
