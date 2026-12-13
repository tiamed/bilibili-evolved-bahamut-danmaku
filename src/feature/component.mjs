import { DEFAULT_FONT_SIZE, DEFAULT_LIST_PREFIX } from '../bahamut/constants.mjs'
import { startBahamutFeature } from './start.mjs'

/**
 * Same pages as Bilibili-Evolved's danmaku merger, plus cheese (课堂) player pages.
 * `matchUrlPattern` treats strings as substrings of the URL with the query removed.
 */
export const PAGE_URLS = [
  '//www.bilibili.com/video/',
  '//www.bilibili.com/bangumi/play/',
  '//www.bilibili.com/cheese/',
  '//www.bilibili.com/medialist/play/watchlater',
  '//www.bilibili.com/list/watchlater',
  '//www.bilibili.com/medialist/play/ml',
  '//www.bilibili.com/list/ml',
  /\/\/www\.bilibili\.com\/medialist\/play\/\d+/,
  /\/\/www\.bilibili\.com\/list\/\d+/,
  /\/\/www\.bilibili\.com\/list\//,
  /\/\/www\.bilibili\.com\/festival\//,
]

const VIDEO_TAG = {
  name: 'video',
  displayName: '视频',
  color: '#2196F3',
  icon: 'mdi-play-circle-outline',
  order: 1,
}

let stopFeature = null
let lastContext = null

function pageWindow() {
  if (typeof unsafeWindow !== 'undefined' && unsafeWindow) {
    return unsafeWindow
  }
  return window
}

function notify(context, message) {
  const Toast = context.coreApis?.toast?.Toast
  if (!Toast) {
    return
  }
  try {
    Toast.info(message, '巴哈弹幕', 3000)
  } catch {
    // The toast API is optional for the panel status line.
  }
}

function run(context) {
  stopFeature?.()
  stopFeature = startBahamutFeature({
    document,
    ai: context.coreApis?.ai,
    settings: context.settings,
    getPage: pageWindow,
    monkey: details => {
      const request = context.coreApis?.ajax?.monkey
      if (typeof request !== 'function') {
        throw new Error('需要 Bilibili-Evolved 的 GM_xmlhttpRequest（coreApis.ajax.monkey）')
      }
      return request(details)
    },
    notify: message => notify(context, message),
    watchVideo: callback => {
      const videoChange = context.coreApis?.observer?.videoChange
      if (typeof videoChange === 'function') {
        videoChange(callback)
      }
    },
  })
}

export const component = {
  name: 'bahamutDanmakuMerge',
  displayName: '巴哈姆特弹幕合并',
  description:
    '把巴哈姆特动画疯或 Niconico 的弹幕合并进当前 B 站视频的原生弹幕。搜索繁体标题，或粘贴动画疯链接 / sn。Niconico 支持 AI 翻译。',
  author: {
    name: '基于 Danmaku-Anywhere / dango',
    link: 'https://github.com/Danmaku-Anywhere/dango',
  },
  tags: [VIDEO_TAG],
  options: {
    autoLoad: {
      defaultValue: true,
      displayName: '记住并自动合并上次绑定',
    },
    prefixList: {
      defaultValue: true,
      displayName: '右侧列表显示来源前缀（画面保持原文）',
    },
    listPrefix: {
      defaultValue: DEFAULT_LIST_PREFIX,
      displayName: '列表前缀',
    },
    timeOffset: {
      defaultValue: 0,
      displayName: '新绑定的默认时间偏移（秒）',
      slider: { min: -180, max: 180, step: 0.1 },
    },
    fontSize: {
      defaultValue: DEFAULT_FONT_SIZE,
      displayName: '字号',
      slider: { min: 12, max: 64, step: 1 },
    },
    bindings: {
      defaultValue: '{}',
      hidden: true,
    },
  },
  urlInclude: PAGE_URLS,
  entry(context) {
    lastContext = context
    run(context)
  },
  reload() {
    if (lastContext) {
      run(lastContext)
    }
  },
  unload() {
    stopFeature?.()
    stopFeature = null
  },
}
