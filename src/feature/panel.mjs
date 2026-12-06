const STYLE_ID = 'be-bahamut-danmaku-style'

const CSS = `
#be-bahamut-danmaku-button {
  margin-left: 8px;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
  line-height: 1.4;
}
#be-bahamut-danmaku-button.be-bahamut-floating {
  position: fixed;
  right: 16px;
  bottom: 72px;
  z-index: 100002;
  margin: 0;
  padding: 6px 10px;
  border-radius: 999px;
  background: #212121;
  color: #fff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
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
  border-radius: 10px;
  background: #fff;
  color: #222;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.28);
  font-size: 13px;
  line-height: 1.45;
}
#be-bahamut-danmaku-panel[hidden] { display: none; }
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
}
#be-bahamut-danmaku-panel button {
  font: inherit;
  cursor: pointer;
}
#be-bahamut-danmaku-panel .be-bahamut-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 8px 0;
}
#be-bahamut-danmaku-panel input[type="text"],
#be-bahamut-danmaku-panel input[type="number"] {
  width: 100%;
  margin-top: 4px;
  padding: 6px 8px;
  border: 1px solid #ccc;
  border-radius: 6px;
  background: #fff;
  color: #222;
}
#be-bahamut-danmaku-panel .be-bahamut-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 8px 0;
  max-height: 180px;
  overflow: auto;
}
#be-bahamut-danmaku-panel .be-bahamut-list button {
  text-align: left;
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: #fafafa;
  color: #222;
}
#be-bahamut-danmaku-panel .be-bahamut-list button[aria-pressed="true"] {
  border-color: #00a1d6;
  background: #e8f7fc;
}
#be-bahamut-danmaku-panel .be-bahamut-status {
  min-height: 1.4em;
  margin: 8px 0 0;
  color: #444;
  white-space: pre-wrap;
}
#be-bahamut-danmaku-panel .be-bahamut-key {
  margin: 0 0 8px;
  color: #666;
  word-break: break-all;
}
`

function button(document, label, action) {
  const element = document.createElement('button')
  element.type = 'button'
  element.dataset.action = action
  element.textContent = label
  return element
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
  toggle.textContent = '巴哈弹幕'
  toggle.className = 'be-bahamut-floating'

  const panel = document.createElement('section')
  panel.id = 'be-bahamut-danmaku-panel'
  panel.hidden = true
  panel.setAttribute('role', 'dialog')
  panel.setAttribute('aria-label', '巴哈姆特弹幕')

  const header = document.createElement('header')
  const title = document.createElement('h2')
  title.textContent = '巴哈姆特弹幕'
  header.append(title, button(document, '关闭', 'close'))

  const keyLine = document.createElement('p')
  keyLine.className = 'be-bahamut-key'

  const queryLabel = document.createElement('label')
  queryLabel.textContent = '来源'
  const query = document.createElement('input')
  query.type = 'text'
  query.dataset.field = 'query'
  query.placeholder = '繁体标题、ani.gamer.com.tw 链接或 sn'
  queryLabel.append(query)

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
  offsetLabel.append(offset)

  const rememberLabel = document.createElement('label')
  rememberLabel.className = 'be-bahamut-row'
  const remember = document.createElement('input')
  remember.type = 'checkbox'
  remember.dataset.field = 'remember'
  remember.checked = true
  remember.addEventListener('change', () => handlers.remember?.())
  rememberLabel.append(remember, document.createTextNode('记住并在下次自动合并'))

  const actionRow = document.createElement('div')
  actionRow.className = 'be-bahamut-row'
  actionRow.append(
    button(document, '按当前话数选择', 'match-episode'),
    button(document, '合并到当前视频', 'merge'),
    button(document, '清除巴哈弹幕', 'clear'),
  )

  const status = document.createElement('p')
  status.className = 'be-bahamut-status'

  panel.append(header, keyLine, queryLabel, searchRow, series, episodes, offsetLabel, rememberLabel, actionRow, status)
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

export function placeToggle(document, toggle) {
  const favorite = document.querySelector(
    '.video-toolbar .ops .collect, .video-toolbar-v1 .toolbar-left .collect, .video-toolbar-left-item.video-fav, .toolbar .toolbar-left .favorite',
  )
  if (!favorite) {
    toggle.classList.add('be-bahamut-floating')
    if (!toggle.isConnected) {
      document.body.append(toggle)
    }
    return false
  }
  if (toggle.previousElementSibling === favorite && toggle.isConnected) {
    toggle.classList.remove('be-bahamut-floating')
    return true
  }
  toggle.classList.remove('be-bahamut-floating')
  favorite.insertAdjacentElement('afterend', toggle)
  return true
}
