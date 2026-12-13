export function nicoId(input) {
  const match = String(input).trim().match(/^(?:(?:https?:\/\/)?(?:(?:www\.|sp\.)?nicovideo\.jp\/watch\/|nico\.ms\/))?((?:sm|so|nm)?\d+)(?:[?#].*)?$/i)
  if (!match || /^\d+$/.test(match[1]) && !input.includes('/')) return null
  return match[1].toLowerCase()
}

const colors = {
  white: 0xffffff, red: 0xff0000, pink: 0xff8080, orange: 0xffcc00,
  yellow: 0xffff00, green: 0x00ff00, cyan: 0x00ffff, blue: 0x0000ff,
  purple: 0xc000ff, black: 0, white2: 0xcccc99, red2: 0xcc0033,
  pink2: 0xff33cc, orange2: 0xff6600, yellow2: 0x999900, green2: 0x00cc66,
  cyan2: 0x00cccc, blue2: 0x3399ff, purple2: 0x6633cc, black2: 0x666666,
}

export function mapThreads(threads) {
  const rows = new Map()
  for (const thread of threads) {
    for (const c of thread.comments || []) {
      if (!c.body?.trim() || !Number.isFinite(c.vposMs)) continue
      const commands = c.commands || []
      if (commands.includes('invisible')) continue
      const mode = commands.includes('ue') ? 5 : commands.includes('shita') ? 4 : 1
      const color = commands.find(key => Object.hasOwn(colors, key) || /^#[a-f\d]{6}$/i.test(key))
      const rgb = colors[color] ?? (color ? parseInt(color.slice(1), 16) : 0xffffff)
      const sn = c.id || [thread.id, thread.fork, c.no].join('_')
      rows.set(sn, { sn, m: c.body, p: `${c.vposMs / 1000},${mode},${rgb}` })
    }
  }
  return [...rows.values()]
}

export async function loadNicoComments(monkey, id) {
  if (!/^(?:sm|so|nm)?\d+$/.test(id)) throw new Error('无效的 Niconico ID')
  const origin = 'https://www.nicovideo.jp'
  const html = await monkey({ method: 'GET', url: origin + '/watch/' + id, responseType: 'text' })
  const raw = html?.match(/<meta\b[^>]*name="server-response"[^>]*content="([^"]+)"/i)?.[1]
  if (!raw) throw new Error('无法读取 Niconico 视频页，请检查访问权限')
  const entities = { quot: '"', amp: '&', lt: '<', gt: '>', '#39': "'" }
  const data = JSON.parse(raw.replace(/&(quot|amp|lt|gt|#39);/g, (_, key) => entities[key]))
  const watch = data.data?.response
  const nv = (watch?.$watchV4?.data ?? watch)?.comment?.nvComment
  if (!nv?.threadKey || !nv.params || nv.server !== 'https://public.nvcomment.nicovideo.jp') {
    throw new Error('Niconico 未提供可用的弹幕接口')
  }
  const response = await monkey({
    method: 'POST', url: nv.server + '/v1/threads', responseType: 'json',
    headers: { 'Content-Type': 'application/json', 'X-Frontend-Id': '6', 'X-Frontend-Version': '0', Origin: origin },
    data: JSON.stringify({ threadKey: nv.threadKey, params: nv.params, additionals: {} }),
  })
  const result = typeof response === 'string' ? JSON.parse(response) : response
  if (!Array.isArray(result?.data?.threads)) throw new Error('Niconico 弹幕请求失败，请重新解析后再试')
  return mapThreads(result.data.threads)
}
