import {
  BAHAMUT_DANMU_GEO,
  BAHAMUT_DANMU_URL,
  BAHAMUT_SEARCH_URL,
  BAHAMUT_VIDEO_URL,
} from './constants.mjs'

export function bahamutSearchUrl(keyword) {
  const url = new URL(BAHAMUT_SEARCH_URL)
  url.searchParams.set('kw', keyword)
  return url.toString()
}

export function bahamutVideoUrl(videoSn) {
  const url = new URL(BAHAMUT_VIDEO_URL)
  url.searchParams.set('videoSn', String(videoSn))
  return url.toString()
}

export function bahamutDanmuUrl(videoSn) {
  const url = new URL(BAHAMUT_DANMU_URL)
  url.searchParams.set('geo', BAHAMUT_DANMU_GEO)
  url.searchParams.set('videoSn', String(videoSn))
  return url.toString()
}

/**
 * Accept a bare sn, `sn=123`, or an ani.gamer.com.tw / api URL that carries sn or videoSn.
 * Returns null when the text is a search keyword instead of an episode id.
 */
export function parseBahamutVideoSn(input) {
  const text = String(input ?? '').trim()
  if (!text) {
    return null
  }
  if (/^\d+$/.test(text)) {
    return text
  }
  const labeled = text.match(/(?:^|[?&#\s])(?:sn|videoSn)=(\d+)\b/i)
  if (labeled) {
    return labeled[1]
  }
  try {
    const url = new URL(text)
    const sn = url.searchParams.get('sn') || url.searchParams.get('videoSn')
    if (sn && /^\d+$/.test(sn)) {
      return sn
    }
  } catch {
    // Not a URL. A title that merely contains digits stays a search keyword.
  }
  return null
}
