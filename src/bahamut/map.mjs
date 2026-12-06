/**
 * Field mapping for Bahamut Anime danmaku.
 *
 * The canonical `{ p, m }` row matches Danmaku-Anywhere dango's bahamut manifest
 * (MIT, Copyright (c) 2023-present Mr-Quin):
 *   p = `${time / 10},${mode},${colorInt},${userid}`
 *   m = text
 *   position 1 → mode 5 (top), position 2 → mode 4 (bottom), otherwise mode 1 (scroll)
 *   color `#RRGGBB` → integer, missing color → white
 *   time is tenths of a second
 * Search / episode parsing follows the same manifest's JSONata output.
 */

const YEAR_PATTERN = /([12][890][0-9][0-9])/
const EPISODE_COUNT_PATTERN = /共\s*(\d+)\s*集/
const HEX_COLOR_PATTERN = /^[0-9a-fA-F]{6}$/

export function parseSeriesYear(info) {
  if (info == null || info === '') {
    return undefined
  }
  const match = String(info).match(YEAR_PATTERN)
  return match ? Number(match[1]) : undefined
}

export function parseSeriesEpisodeCount(info) {
  if (info == null || info === '') {
    return undefined
  }
  const match = String(info).match(EPISODE_COUNT_PATTERN)
  return match ? Number(match[1]) : undefined
}

export function mapSearchPayload(payload) {
  const rows = payload?.anime
  if (!Array.isArray(rows)) {
    return []
  }
  const results = []
  for (const row of rows) {
    if (!row || (row.video_sn !== 0 && !row.video_sn) || !row.title) {
      continue
    }
    const videoSn = String(row.video_sn)
    results.push({
      providerIds: { videoSn },
      indexedId: videoSn,
      title: String(row.title),
      type: '动漫',
      year: parseSeriesYear(row.info),
      imageUrl: row.cover || undefined,
      episodeCount: parseSeriesEpisodeCount(row.info),
    })
  }
  return results
}

export function mapEpisodesPayload(payload) {
  const episodes = payload?.data?.anime?.episodes
  if (!episodes || typeof episodes !== 'object') {
    return []
  }
  const groups = Array.isArray(episodes) ? episodes : Object.values(episodes)
  const results = []
  for (const group of groups) {
    const list = Array.isArray(group) ? group : [group]
    for (const item of list) {
      if (!item || (item.videoSn !== 0 && !item.videoSn)) {
        continue
      }
      const videoSn = String(item.videoSn)
      const hasEpisode = item.episode !== undefined && item.episode !== null && item.episode !== ''
      results.push({
        providerIds: { videoSn },
        indexedId: videoSn,
        title: `第${hasEpisode ? String(item.episode) : ''}集`,
        episodeNumber: hasEpisode ? Number(item.episode) : undefined,
      })
    }
  }
  return results
}

export function colorToInt(color) {
  const hex = String(color || '#FFFFFF').replace(/^#/, '')
  if (!HEX_COLOR_PATTERN.test(hex)) {
    return 16777215
  }
  return Number.parseInt(hex, 16)
}

export function positionToMode(position) {
  const value = Number(position)
  if (value === 1) {
    return 5
  }
  if (value === 2) {
    return 4
  }
  return 1
}

/**
 * Format tenths-of-a-second the way JSONata `$string(time / 10)` does:
 * `0` stays `"0"`, `2` becomes `"0.2"`, `54` becomes `"5.4"`.
 */
export function formatDanmakuTime(time) {
  const value = Number(time)
  if (!Number.isFinite(value)) {
    return null
  }
  const seconds = value / 10
  return String(Object.is(seconds, -0) ? 0 : seconds)
}

/**
 * Map one Bahamut danmu row to the canonical comment.
 * Rows without text are dropped, matching the manifest filter `danmu[text]`.
 */
export function mapDanmakuRow(row) {
  if (!row || row.text == null || row.text === '') {
    return null
  }
  const time = formatDanmakuTime(row.time)
  if (time == null) {
    return null
  }
  const mode = positionToMode(row.position)
  const color = colorToInt(row.color)
  const userid = row.userid ? String(row.userid) : ''
  const comment = {
    p: `${time},${mode},${color},${userid}`,
    m: String(row.text),
  }
  if (row.sn != null && row.sn !== '') {
    comment.sn = String(row.sn)
  }
  return comment
}

export function mapDanmakuPayload(payload) {
  const rows = payload?.data?.danmu
  if (!Array.isArray(rows)) {
    return []
  }
  const comments = []
  for (const row of rows) {
    const comment = mapDanmakuRow(row)
    if (comment) {
      comments.push(comment)
    }
  }
  return comments
}
