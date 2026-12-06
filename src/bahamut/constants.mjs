/**
 * Bahamut Anime (動畫瘋) endpoints and the public app User-Agent declared by
 * Danmaku-Anywhere dango's bahamut manifest:
 * https://github.com/Danmaku-Anywhere/dango/blob/master/packages/dango-manifests/src/manifests/bahamut.json
 *
 * That manifest rewrites only this User-Agent. It is a client identifier, not a credential.
 */
export const BAHAMUT_APP_USER_AGENT =
  'Anime/2.29.2 (7N5749MM3F.tw.com.gamer.anime; build:972; iOS 26.0.0) Alamofire/5.6.4'

export const BAHAMUT_SEARCH_URL = 'https://api.gamer.com.tw/mobile_app/anime/v1/search.php'
export const BAHAMUT_VIDEO_URL = 'https://api.gamer.com.tw/anime/v1/video.php'
export const BAHAMUT_DANMU_URL = 'https://api.gamer.com.tw/anime/v1/danmu.php'

/** Regions requested by the dango danmaku step. Not a proxy and not a login. */
export const BAHAMUT_DANMU_GEO = 'TW,HK'

/** Screen comments use this dmid prefix so they stay distinct from Evolved's `dmmerger_`. */
export const BAHAMUT_DMID_PREFIX = 'bahamutdm_'

/** Bilibili's usual scroll font size. The dango manifest does not map Bahamut's size field. */
export const DEFAULT_FONT_SIZE = 25

export const DEFAULT_LIST_PREFIX = '巴哈'
