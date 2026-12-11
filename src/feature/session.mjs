import { BAHAMUT_APP_USER_AGENT } from '../bahamut/constants.mjs'
import { mapDanmakuPayload, mapEpisodesPayload, mapSearchPayload } from '../bahamut/map.mjs'
import { bahamutDanmuUrl, bahamutSearchUrl, bahamutVideoUrl } from '../bahamut/urls.mjs'
import { toTraditional } from '../chinese/to-traditional.mjs'
import { toNativeItems } from '../merge/native-item.mjs'
import { injectBahamutDanmaku } from '../player/inject.mjs'

export async function fetchBahamutJson(monkey, url) {
  const response = await monkey({
    method: 'GET',
    url,
    responseType: 'json',
    headers: {
      Accept: 'application/json',
      'User-Agent': BAHAMUT_APP_USER_AGENT,
    },
  })
  if (typeof response === 'string') {
    return JSON.parse(response)
  }
  return response
}

/**
 * Keywords actually sent to Bahamut search.
 * Simplified input is converted first. The original is only tried when that
 * conversion changed the text and the traditional query returned nothing.
 */
export function bahamutSearchQueries(keyword) {
  const query = String(keyword || '').trim()
  if (!query) {
    return []
  }
  const traditional = toTraditional(query)
  if (!traditional || traditional === query) {
    return [query]
  }
  return [traditional, query]
}

export async function searchBahamut(monkey, keyword) {
  const queries = bahamutSearchQueries(keyword)
  let results = []
  for (let index = 0; index < queries.length; index += 1) {
    const payload = await fetchBahamutJson(monkey, bahamutSearchUrl(queries[index]))
    results = mapSearchPayload(payload)
    if (results.length || index === queries.length - 1) {
      return results
    }
  }
  return results
}

export async function loadBahamutEpisodes(monkey, videoSn) {
  const payload = await fetchBahamutJson(monkey, bahamutVideoUrl(videoSn))
  return mapEpisodesPayload(payload)
}

export async function loadBahamutComments(monkey, videoSn) {
  const payload = await fetchBahamutJson(monkey, bahamutDanmuUrl(videoSn))
  return mapDanmakuPayload(payload)
}

export async function mergeComments(page, comments, options) {
  const items = toNativeItems(comments, options)
  const result = await injectBahamutDanmaku(page, items)
  return { ...result, items }
}
