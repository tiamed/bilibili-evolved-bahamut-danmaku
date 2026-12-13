import { nicoId, loadNicoComments } from '../nico/comments.mjs'
import { translateComments } from '../nico/translate.mjs'
import { BAHAMUT_DMID_PREFIX, DEFAULT_FONT_SIZE, DEFAULT_LIST_PREFIX } from '../bahamut/constants.mjs'
import { parseBahamutVideoSn } from '../bahamut/urls.mjs'
import {
  bilibiliVideoKey,
  guessSearchTitle,
  readBindings,
  readEpisodeHint,
  readPlaybackIdentity,
  writeBindings,
} from '../bind/identity.mjs'
import { getDatabase, purgeBahamutDanmaku } from '../player/inject.mjs'
import { toTraditional } from '../chinese/to-traditional.mjs'
import { loadBahamutComments, loadBahamutEpisodes, mergeComments, searchBahamut } from './session.mjs'
import { mountPanel, placeToggle } from './panel.mjs'

const PLAYER_EVENTS = ['danmaku-loaded', 'dm-loaded', 'segment']

function errorText(error) {
  if (!error) {
    return '请求失败'
  }
  if (typeof error === 'string') {
    return error
  }
  if (error && typeof error.message === 'string' && error.message) {
    return error.message
  }
  try {
    return JSON.stringify(error)
  } catch {
    return String(error)
  }
}

function readOptions(settings) {
  const options = settings?.options || {}
  return {
    autoLoad: options.autoLoad !== false,
    prefixList: options.prefixList !== false,
    listPrefix: options.listPrefix || DEFAULT_LIST_PREFIX,
    timeOffset: Number.isFinite(Number(options.timeOffset)) ? Number(options.timeOffset) : 0,
    fontSize: Number(options.fontSize) || DEFAULT_FONT_SIZE,
    bindings: readBindings(
      typeof options.bindings === 'string' ? options.bindings : JSON.stringify(options.bindings || {}),
    ),
  }
}

function saveBindings(settings, bindings) {
  if (settings?.options) {
    settings.options.bindings = writeBindings(bindings)
  }
}

async function waitForDatabase(getPage, timeoutMs, cancelled) {
  const started = Date.now()
  while (Date.now() - started < timeoutMs) {
    if (cancelled()) {
      return null
    }
    const database = getDatabase(getPage())
    if (database && typeof database.addList === 'function') {
      return database
    }
    await new Promise(resolve => setTimeout(resolve, 250))
  }
  return null
}

function readClock(document, page) {
  const media = document.querySelector?.('video, bwp-video')
  if (media && Number.isFinite(media.currentTime)) {
    return media.currentTime
  }
  if (typeof page?.player?.getCurrentTime === 'function') {
    const time = Number(page.player.getCurrentTime())
    return Number.isFinite(time) ? time : null
  }
  return null
}

function restoreClock(document, time) {
  if (time == null) {
    return
  }
  const media = document.querySelector?.('video, bwp-video')
  if (media && Number.isFinite(media.currentTime) && Math.abs(media.currentTime - time) > 1) {
    try {
      media.currentTime = time
    } catch {
      // Seeking can be rejected while the media is detached.
    }
  }
}

/**
 * Mount the player control and keep Bahamut comments merged for the current Bilibili video.
 * `monkey` is Evolved's `coreApis.ajax.monkey` (GM_xmlhttpRequest). No public CORS proxy.
 */
export function startBahamutFeature({ document, settings, ai, getPage, monkey, notify, watchVideo }) {
  const panel = mountPanel(document, {
    providers: () => {
      try {
        return ai?.getAIProviders?.() || []
      } catch {
        return []
      }
    },
    search: () => runSearch(),
    'fill-title': () => panel.setQuery(guessSearchTitle(document.title)),
    merge: () => runMerge({ manual: true }),
    clear: () => clearDanmaku(),
    'match-episode': () => matchCurrentEpisode(),
    'pick-series': target => pickSeries(target?.dataset?.sn),
    'pick-episode': target => pickEpisode(target?.dataset?.sn),
    remember: () => {
      if (settings?.options) {
        settings.options.autoLoad = panel.remember()
      }
    },
  })
  const optionsAtStart = readOptions(settings)
  panel.setRemember(optionsAtStart.autoLoad)
  panel.setOffset(optionsAtStart.timeOffset)

  let disposed = false
  let token = 0
  let mergeTicket = 0
  let videoKey = ''
  let series = []
  let episodes = []
  let selected = null
  let originalNico = null
  let cachedComments = null
  let cachedSn = ''
  let suppressed = false
  let attemptedKey = ''
  let resyncs = 0
  let syncing = false
  let resyncTimer = 0
  let unhookPlayer = () => {}
  const seenPlayers = new WeakSet()

  const cancelled = myToken => disposed || myToken !== token

  function page() {
    return getPage() || {}
  }

  function identity() {
    const current = page()
    const href = current.location?.href || document.location?.href || ''
    return readPlaybackIdentity(current, href)
  }

  function currentKey() {
    return bilibiliVideoKey(identity())
  }

  function rememberChecked() {
    const checked = panel.remember()
    if (settings?.options) {
      settings.options.autoLoad = checked
    }
    return checked
  }

  function persistBinding(binding) {
    const options = readOptions(settings)
    const bindings = options.bindings
    if (binding) {
      bindings[videoKey] = binding
    } else {
      delete bindings[videoKey]
    }
    saveBindings(settings, bindings)
  }

  function setStatus(text, toast = false) {
    panel.setStatus(text)
    if (toast) {
      notify?.(text)
    }
  }

  function refreshKeyLabel() {
    const binding = readOptions(settings).bindings[videoKey]
    const bound = binding?.videoSn.startsWith('nico-')
      ? '已绑定 Niconico ' + binding.videoSn.slice(5)
      : binding
      ? `已绑定 ${binding.title || '巴哈'} ${binding.episodeTitle || ''} sn ${binding.videoSn}`
      : '尚未绑定弹幕来源'
    panel.setKey(`当前视频 ${videoKey}\n${bound}`)
  }

  function hookPlayer() {
    const player = page().player
    if (!player || typeof player.on !== 'function' || seenPlayers.has(player)) {
      return
    }
    seenPlayers.add(player)
    const handler = () => scheduleResync()
    for (const eventName of PLAYER_EVENTS) {
      try {
        player.on(eventName, handler)
      } catch {
        // The player build may not emit every name.
      }
    }
    const previous = unhookPlayer
    unhookPlayer = () => {
      previous()
      if (typeof player.off !== 'function') {
        return
      }
      for (const eventName of PLAYER_EVENTS) {
        try {
          player.off(eventName, handler)
        } catch {
          // ignore
        }
      }
    }
  }

  function scheduleResync() {
    if (disposed || !cachedComments || cachedSn !== selected?.videoSn) {
      return
    }
    window.clearTimeout(resyncTimer)
    resyncTimer = window.setTimeout(() => {
      if (disposed || syncing || !cachedComments || cachedSn !== selected?.videoSn || resyncs >= 3) {
        return
      }
      const database = getDatabase(page())
      const present = database?.dmArray?.some(item =>
        String(item?.dmid || '').startsWith(BAHAMUT_DMID_PREFIX),
      )
      if (present) {
        return
      }
      resyncs += 1
      applyComments(cachedComments, selected, token, { quiet: true, ticket: mergeTicket })
    }, 800)
  }

  async function applyComments(comments, episode, myToken, { quiet, ticket } = {}) {
    const stale = () => cancelled(myToken) || (ticket != null && ticket !== mergeTicket)
    if (stale()) {
      return null
    }
    const database = await waitForDatabase(page, 12000, stale)
    if (!database) {
      if (!quiet && !stale()) {
        setStatus('播放器弹幕还没就绪。先播放 5～10 秒，再点一次合并。', true)
      }
      return null
    }
    if (stale()) {
      return null
    }
    const options = readOptions(settings)
    const clock = readClock(document, page())
    syncing = true
    let result
    try {
      result = await mergeComments(page(), comments, {
        offsetSeconds: panel.offset(),
        fontSize: options.fontSize,
        listPrefix: episode.videoSn.startsWith('nico-') ? 'Nico' : options.listPrefix,
        prefixList: options.prefixList,
        sourceId: episode.videoSn,
      })
    } finally {
      syncing = false
    }
    if (stale()) {
      return null
    }
    restoreClock(document, clock)
    hookPlayer()
    cachedComments = comments
    cachedSn = episode.videoSn
    if (!result.ok && result.reason === 'no_db') {
      if (!quiet) {
        setStatus('没有找到原生弹幕数据库。先播放几秒后再合并。')
      }
      return result
    }
    const listNote = result.list ? '右侧列表已写入' : '右侧列表未就绪（画面已合并，打开弹幕列表后再合并一次）'
    if (!quiet) {
      setStatus(`已合并 ${result.count} 条。画面 ${result.screen} 条，${listNote}。`, true)
    }
    return result
  }

  async function runMerge({ manual }) {
    const episode = selected
    const isNico = episode?.videoSn.startsWith('nico-')
    if (!episode) {
      setStatus('请先搜索巴哈作品并选集，或解析 Niconico 链接。')
      panel.open()
      return
    }
    const myToken = token
    const ticket = ++mergeTicket
    const stale = () => cancelled(myToken) || ticket !== mergeTicket
    suppressed = false
    if (manual) {
      resyncs = 0
      attemptedKey = videoKey
    }
    try {
      if (!manual) {
        panel.setStatus(`正在合并 ${episode.episodeTitle || episode.videoSn} …`)
      } else {
        setStatus(isNico ? '正在获取 Niconico 弹幕…' : '正在获取巴哈弹幕…')
      }
      let comments
      let missing = 0
      if (isNico) {
        const model = manual && panel.model()
        const id = episode.videoSn.slice(5)
        if (originalNico?.id !== id) {
          const rows = await loadNicoComments(monkey, id)
          if (stale()) return
          originalNico = { id, rows }
        }
        comments = originalNico.rows
        if (model) {
          const translated = await translateComments(comments, ai.getAIProvider(model), stale,
            (done, total) => setStatus(`正在翻译 Niconico 弹幕 ${done}/${total}…`))
          comments = translated.rows
          missing = translated.missing
        }
      } else {
        comments = cachedComments && cachedSn === episode.videoSn
          ? cachedComments
          : await loadBahamutComments(monkey, episode.videoSn)
      }
      if (stale()) {
        return
      }
      if (!comments.length) {
        setStatus('这一集没有解析到弹幕。接口可能改了，或该集确实没有弹幕。')
        return
      }
      const result = await applyComments(comments, episode, myToken, { quiet: false, ticket })
      if (!result || stale()) {
        return
      }
      if (missing) setStatus(`已合并 ${comments.length} 条，${missing} 种文本翻译失败，已保留原文。请检查模型配置。`, true)
      if (rememberChecked()) {
        persistBinding({
          videoSn: episode.videoSn,
          title: episode.title,
          episodeTitle: episode.episodeTitle,
          episodeNumber: episode.episodeNumber,
          offset: panel.offset(),
        })
      } else {
        persistBinding(null)
      }
      refreshKeyLabel()
    } catch (error) {
      if (!stale()) {
        setStatus(`合并弹幕失败：${errorText(error)}`, true)
      }
    }
  }

  function clearDanmaku() {
    token += 1
    originalNico = null
    cachedComments = null
    cachedSn = ''
    suppressed = true
    const removed = purgeBahamutDanmaku(page())
    setStatus(
      removed ? `已清除 ${removed} 条导入弹幕。本集不会自动合并，直到再次点击合并。` : '当前画面没有导入弹幕。',
      true,
    )
  }

  function pickEpisode(videoSn) {
    const episode = episodes.find(item => item.indexedId === String(videoSn))
    if (!episode) {
      return
    }
    const seriesTitle = series.find(item => item.indexedId === episode.indexedId)?.title || selected?.title || ''
    selected = {
      videoSn: episode.indexedId,
      title: seriesTitle,
      episodeTitle: episode.title,
      episodeNumber: episode.episodeNumber,
    }
    cachedComments = null
    cachedSn = ''
    mergeTicket += 1
    panel.markEpisode(episode.indexedId)
    panel.setStatus(`已选择 ${episode.title}（sn ${episode.indexedId}）。点「合并到当前视频」。`)
  }

  async function pickSeries(videoSn) {
    if (!videoSn) {
      return
    }
    const myToken = token
    const chosen = series.find(item => item.indexedId === String(videoSn))
    panel.setStatus('正在读取分集…')
    try {
      episodes = await loadBahamutEpisodes(monkey, videoSn)
    } catch (error) {
      if (!cancelled(myToken)) {
        setStatus(`读取分集失败：${errorText(error)}`)
      }
      return
    }
    if (cancelled(myToken)) {
      return
    }
    if (chosen) {
      series = series.map(item => (item.indexedId === chosen.indexedId ? chosen : item))
    }
    selected = null
    panel.setEpisodes(episodes, '')
    if (!episodes.length) {
      setStatus('没有解析到分集。可以直接把某一集的 sn 贴进输入框。')
      return
    }
    const duplicated = new Set(episodes.map(item => item.episodeNumber)).size !== episodes.length
    setStatus(
      duplicated
        ? `共 ${episodes.length} 集。相同集数可能是不同版本，请核对 sn。`
        : `共 ${episodes.length} 集。选择一集后合并。`,
    )
  }

  function matchCurrentEpisode() {
    if (!episodes.length) {
      setStatus('先搜到作品或解析 sn，才能按话数选择。')
      return
    }
    const heading = document.querySelector('h1')?.textContent || ''
    const episodeNumber = readEpisodeHint([document.title, heading])
    if (!episodeNumber) {
      setStatus('没有从当前标题里读到「第N话 / 第N集」。请手动选择。')
      return
    }
    const matches = episodes.filter(item => item.episodeNumber === episodeNumber)
    if (!matches.length) {
      setStatus(`巴哈分集里没有第 ${episodeNumber} 集。`)
      return
    }
    pickEpisode(matches[0].indexedId)
    if (matches.length > 1) {
      setStatus(`第 ${episodeNumber} 集有 ${matches.length} 个版本，已选 sn ${matches[0].indexedId}。请核对后再合并。`)
    }
  }

  async function runSearch() {
    const query = panel.query().trim()
    if (!query) {
      setStatus('输入繁体标题、动画疯链接，或纯数字 sn。')
      return
    }
    const myToken = ++token
    const id = nicoId(query)
    panel.showNico(!!id)
    selected = null
    series = []
    episodes = []
    panel.setSeries([])
    panel.setEpisodes([], '')
    if (id) {
      selected = { videoSn: 'nico-' + id, title: 'Niconico', episodeTitle: id }
      setStatus(`已选择 Niconico ${id}。选择原文或翻译模型后点击合并。`)
      return
    }
    const directSn = parseBahamutVideoSn(query)
    try {
      if (directSn) {
        panel.setStatus(`正在解析 sn ${directSn} …`)
        episodes = await loadBahamutEpisodes(monkey, directSn)
        if (cancelled(myToken)) {
          return
        }
        series = []
        panel.setSeries([])
        panel.setEpisodes(episodes, '')
        const exact = episodes.find(item => item.indexedId === directSn)
        if (exact) {
          pickEpisode(directSn)
          setStatus(`已定位 sn ${directSn}。确认集数后合并。`)
        } else if (episodes.length) {
          setStatus('这个 sn 打开了作品分集，但没有正好等于它的一集。请从列表里选。')
        } else {
          setStatus('没有读到分集。确认 sn 是否是动画疯的 videoSn。')
        }
        return
      }
      const traditional = toTraditional(query)
      panel.setStatus(
        traditional === query ? '正在搜索巴哈姆特…' : `正在用繁体「${traditional}」搜索…`,
      )
      series = await searchBahamut(monkey, query)
      if (cancelled(myToken)) {
        return
      }
      episodes = []
      selected = null
      panel.setSeries(series)
      panel.setEpisodes([], '')
      setStatus(
        series.length
          ? `找到 ${series.length} 部。点一部查看分集。`
          : '没有结果。已先搜繁体，没有命中时再试了原文。也可以粘贴链接或 sn。',
      )
    } catch (error) {
      if (!cancelled(myToken)) {
        setStatus(`请求巴哈失败：${errorText(error)}`)
      }
    }
  }

  async function onVideoChange() {
    const nextKey = currentKey()
    if (nextKey === videoKey) {
      hookPlayer()
      return
    }
    token += 1
    originalNico = null
    videoKey = nextKey
    suppressed = false
    cachedComments = null
    cachedSn = ''
    resyncs = 0
    selected = null
    episodes = []
    series = []
    panel.setSeries([])
    panel.setEpisodes([], '')
    const options = readOptions(settings)
    const binding = options.bindings[videoKey]
    panel.showNico(!!binding?.videoSn.startsWith('nico-'))
    panel.setOffset(binding ? binding.offset : options.timeOffset)
    panel.setRemember(options.autoLoad)
    refreshKeyLabel()
    hookPlayer()
    if (!binding || !options.autoLoad || suppressed || attemptedKey === videoKey) {
      return
    }
    attemptedKey = videoKey
    selected = {
      videoSn: binding.videoSn,
      title: binding.title,
      episodeTitle: binding.episodeTitle,
      episodeNumber: binding.episodeNumber,
    }
    panel.setStatus(`正在自动合并已记住的 ${binding.episodeTitle || binding.videoSn} …`)
    await runMerge({ manual: false })
  }

  const stopWatch = typeof watchVideo === 'function' ? watchVideo(() => {
    if (!disposed) {
      onVideoChange()
    }
  }) : null
  const pollTimer = window.setInterval(() => {
    if (disposed) {
      return
    }
    placeToggle(document, panel.toggle)
    if (currentKey() !== videoKey) {
      onVideoChange()
    } else {
      hookPlayer()
    }
  }, 1000)
  placeToggle(document, panel.toggle)

  onVideoChange()

  return () => {
    disposed = true
    token += 1
    originalNico = null
    window.clearTimeout(resyncTimer)
    window.clearInterval(pollTimer)
    try {
      stopWatch?.()
    } catch {
      // videoChange has no unsubscribe in some Evolved builds.
    }
    unhookPlayer()
    purgeBahamutDanmaku(page())
    panel.destroy()
  }
}
