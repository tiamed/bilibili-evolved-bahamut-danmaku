const EPISODE_HINT_PATTERN = /第\s*0*(\d+)\s*[话話集]/

export function readPlaybackIdentity(page, href) {
  const url = String(href || '')
  const bvidFromUrl = (url.match(/\/video\/(BV[0-9A-Za-z]{10})/) || [])[1] || ''
  const ep = (url.match(/\/bangumi\/play\/ep(\d+)/i) || [])[1] || ''
  const ss = (url.match(/\/bangumi\/play\/ss(\d+)/i) || [])[1] || ''
  const cidFromQuery = (url.match(/[?&]cid=(\d+)/) || [])[1] || ''
  return {
    bvid: String(page?.bvid || bvidFromUrl || ''),
    aid: page?.aid != null && page.aid !== '' ? String(page.aid) : '',
    cid: page?.cid != null && page.cid !== '' ? String(page.cid) : cidFromQuery,
    ep,
    ss,
    href: url,
  }
}

/** Stable key for the current Bilibili video/episode. cid keeps multi-part and bangumi episodes apart. */
export function bilibiliVideoKey(identity) {
  const head =
    identity.bvid ||
    (identity.ep ? `ep${identity.ep}` : identity.ss ? `ss${identity.ss}` : identity.aid ? `av${identity.aid}` : 'page')
  return identity.cid ? `${head}@${identity.cid}` : head
}

export function readEpisodeNumber(text) {
  const match = String(text || '').match(EPISODE_HINT_PATTERN)
  return match ? Number(match[1]) : null
}

export function readEpisodeHint(texts) {
  for (const text of texts) {
    const episode = readEpisodeNumber(text)
    if (episode) {
      return episode
    }
  }
  return null
}

export function guessSearchTitle(title) {
  return String(title || '')
    .replace(/[_\-|｜].*哔哩哔哩.*$/u, '')
    .replace(/_番剧.*$/u, '')
    .replace(/第\s*\d+\s*[话話集]\s*/u, '')
    .replace(/[-_]\s*bilibili\s*$/i, '')
    .trim()
}

export function normalizeBinding(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return null
  }
  const videoSn = String(value.videoSn || '')
  if (!/^(?:nico-(?:sm|so|nm)?)?\d+$/.test(videoSn)) {
    return null
  }
  const offset = Number(value.offset)
  const episodeNumber = Number(value.episodeNumber)
  return {
    videoSn,
    title: String(value.title || ''),
    episodeTitle: String(value.episodeTitle || ''),
    episodeNumber: Number.isFinite(episodeNumber) ? episodeNumber : undefined,
    offset: Number.isFinite(offset) ? offset : 0,
  }
}

export function readBindings(json) {
  let data
  try {
    data = JSON.parse(json || '{}')
  } catch {
    return {}
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {}
  }
  const bindings = {}
  for (const [key, value] of Object.entries(data)) {
    const binding = normalizeBinding(value)
    if (binding) {
      bindings[key] = binding
    }
  }
  return bindings
}

export function writeBindings(bindings) {
  return JSON.stringify(bindings)
}
