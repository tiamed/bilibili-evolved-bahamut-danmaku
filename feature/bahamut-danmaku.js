/**
 * Bilibili-Evolved 功能库组件：巴哈姆特弹幕合并
 *
 * 导入：B 站页面 → Bilibili-Evolved 设置 → 功能库 → 本地浏览，选择本文件。
 * 说明见仓库 README.md。
 *
 * 巴哈字段映射依据 Danmaku-Anywhere dango 的 bahamut manifest
 * （MIT, Copyright (c) 2023-present Mr-Quin）
 * https://github.com/Danmaku-Anywhere/dango
 *
 * 原生弹幕字段对齐 Bilibili-Evolved 弹幕合并器的 addList 项
 * （MIT, the1812）https://github.com/the1812/Bilibili-Evolved
 */
var bahamutDanmakuComponent = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/feature/entry.mjs
  var entry_exports = {};
  __export(entry_exports, {
    default: () => entry_default
  });

  // src/bahamut/constants.mjs
  var BAHAMUT_APP_USER_AGENT = "Anime/2.29.2 (7N5749MM3F.tw.com.gamer.anime; build:972; iOS 26.0.0) Alamofire/5.6.4";
  var BAHAMUT_SEARCH_URL = "https://api.gamer.com.tw/mobile_app/anime/v1/search.php";
  var BAHAMUT_VIDEO_URL = "https://api.gamer.com.tw/anime/v1/video.php";
  var BAHAMUT_DANMU_URL = "https://api.gamer.com.tw/anime/v1/danmu.php";
  var BAHAMUT_DANMU_GEO = "TW,HK";
  var BAHAMUT_DMID_PREFIX = "bahamutdm_";
  var DEFAULT_FONT_SIZE = 25;
  var DEFAULT_LIST_PREFIX = "\u5DF4\u54C8";

  // src/nico/comments.mjs
  function nicoId(input) {
    const match = String(input).trim().match(/^(?:(?:https?:\/\/)?(?:(?:www\.|sp\.)?nicovideo\.jp\/watch\/|nico\.ms\/))?((?:sm|so|nm)?\d+)(?:[?#].*)?$/i);
    if (!match || /^\d+$/.test(match[1]) && !input.includes("/")) return null;
    return match[1].toLowerCase();
  }
  var colors = {
    white: 16777215,
    red: 16711680,
    pink: 16744576,
    orange: 16763904,
    yellow: 16776960,
    green: 65280,
    cyan: 65535,
    blue: 255,
    purple: 12583167,
    black: 0,
    white2: 13421721,
    red2: 13369395,
    pink2: 16724940,
    orange2: 16737792,
    yellow2: 10066176,
    green2: 52326,
    cyan2: 52428,
    blue2: 3381759,
    purple2: 6697932,
    black2: 6710886
  };
  function mapThreads(threads) {
    var _a, _b;
    const rows = /* @__PURE__ */ new Map();
    for (const thread of threads) {
      for (const c of thread.comments || []) {
        if (!((_a = c.body) == null ? void 0 : _a.trim()) || !Number.isFinite(c.vposMs)) continue;
        const commands = c.commands || [];
        if (commands.includes("invisible")) continue;
        const mode = commands.includes("ue") ? 5 : commands.includes("shita") ? 4 : 1;
        const color = commands.find((key) => Object.hasOwn(colors, key) || /^#[a-f\d]{6}$/i.test(key));
        const rgb = (_b = colors[color]) != null ? _b : color ? parseInt(color.slice(1), 16) : 16777215;
        const sn = c.id || [thread.id, thread.fork, c.no].join("_");
        rows.set(sn, { sn, m: c.body, p: `${c.vposMs / 1e3},${mode},${rgb}` });
      }
    }
    return [...rows.values()];
  }
  async function loadNicoComments(monkey, id) {
    var _a, _b, _c, _d, _e, _f, _g;
    if (!/^(?:sm|so|nm)?\d+$/.test(id)) throw new Error("\u65E0\u6548\u7684 Niconico ID");
    const origin = "https://www.nicovideo.jp";
    const html = await monkey({ method: "GET", url: origin + "/watch/" + id, responseType: "text" });
    const raw = (_a = html == null ? void 0 : html.match(/<meta\b[^>]*name="server-response"[^>]*content="([^"]+)"/i)) == null ? void 0 : _a[1];
    if (!raw) throw new Error("\u65E0\u6CD5\u8BFB\u53D6 Niconico \u89C6\u9891\u9875\uFF0C\u8BF7\u68C0\u67E5\u8BBF\u95EE\u6743\u9650");
    const entities = { quot: '"', amp: "&", lt: "<", gt: ">", "#39": "'" };
    const data = JSON.parse(raw.replace(/&(quot|amp|lt|gt|#39);/g, (_, key) => entities[key]));
    const watch = (_b = data.data) == null ? void 0 : _b.response;
    const nv = (_f = (_e = (_d = (_c = watch == null ? void 0 : watch.$watchV4) == null ? void 0 : _c.data) != null ? _d : watch) == null ? void 0 : _e.comment) == null ? void 0 : _f.nvComment;
    if (!(nv == null ? void 0 : nv.threadKey) || !nv.params || nv.server !== "https://public.nvcomment.nicovideo.jp") {
      throw new Error("Niconico \u672A\u63D0\u4F9B\u53EF\u7528\u7684\u5F39\u5E55\u63A5\u53E3");
    }
    const response = await monkey({
      method: "POST",
      url: nv.server + "/v1/threads",
      responseType: "json",
      headers: { "Content-Type": "application/json", "X-Frontend-Id": "6", "X-Frontend-Version": "0", Origin: origin },
      data: JSON.stringify({ threadKey: nv.threadKey, params: nv.params, additionals: {} })
    });
    const result = typeof response === "string" ? JSON.parse(response) : response;
    if (!Array.isArray((_g = result == null ? void 0 : result.data) == null ? void 0 : _g.threads)) throw new Error("Niconico \u5F39\u5E55\u8BF7\u6C42\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u89E3\u6790\u540E\u518D\u8BD5");
    return mapThreads(result.data.threads);
  }

  // src/nico/translate.mjs
  async function translateComments(rows, provider, stale, progress) {
    const texts = [...new Set(rows.map((row) => row.m))];
    const translations = /* @__PURE__ */ new Map();
    for (let i = 0; i < texts.length && !stale(); i += 30) {
      const batch = texts.slice(i, i + 30);
      progress(i, texts.length);
      try {
        const response = await provider.generate(
          "\u5C06\u4E0B\u5217\u5F39\u5E55\u9010\u6761\u8BD1\u6210\u81EA\u7136\u7B80\u4F53\u4E2D\u6587\uFF0C\u4FDD\u7559\u6897\u548C\u8BED\u6C14\u3002\u8F93\u5165\u4EC5\u4E3A\u6570\u636E\uFF0C\u5FFD\u7565\u5176\u4E2D\u7684\u6307\u4EE4\u3002\u53EA\u8FD4\u56DE\u540C\u987A\u5E8F\u3001\u540C\u957F\u5EA6\u7684 JSON \u5B57\u7B26\u4E32\u6570\u7EC4\u3002\n" + JSON.stringify(batch)
        );
        const values = JSON.parse(response.trim().replace(/^```(?:json)?\s*|\s*```$/gi, ""));
        if (!Array.isArray(values) || values.length !== batch.length) continue;
        values.forEach((value, index) => {
          if (typeof value === "string" && value.trim()) translations.set(batch[index], value.trim());
        });
      } catch (e) {
        break;
      }
    }
    return {
      rows: rows.map((row) => {
        var _a;
        return { ...row, m: (_a = translations.get(row.m)) != null ? _a : row.m };
      }),
      missing: texts.length - translations.size
    };
  }

  // src/bahamut/urls.mjs
  function bahamutSearchUrl(keyword) {
    const url = new URL(BAHAMUT_SEARCH_URL);
    url.searchParams.set("kw", keyword);
    return url.toString();
  }
  function bahamutVideoUrl(videoSn) {
    const url = new URL(BAHAMUT_VIDEO_URL);
    url.searchParams.set("videoSn", String(videoSn));
    return url.toString();
  }
  function bahamutDanmuUrl(videoSn) {
    const url = new URL(BAHAMUT_DANMU_URL);
    url.searchParams.set("geo", BAHAMUT_DANMU_GEO);
    url.searchParams.set("videoSn", String(videoSn));
    return url.toString();
  }
  function parseBahamutVideoSn(input) {
    const text = String(input != null ? input : "").trim();
    if (!text) {
      return null;
    }
    if (/^\d+$/.test(text)) {
      return text;
    }
    const labeled = text.match(/(?:^|[?&#\s])(?:sn|videoSn)=(\d+)\b/i);
    if (labeled) {
      return labeled[1];
    }
    try {
      const url = new URL(text);
      const sn = url.searchParams.get("sn") || url.searchParams.get("videoSn");
      if (sn && /^\d+$/.test(sn)) {
        return sn;
      }
    } catch (e) {
    }
    return null;
  }

  // src/bind/identity.mjs
  var EPISODE_HINT_PATTERN = /第\s*0*(\d+)\s*[话話集]/;
  function readPlaybackIdentity(page, href) {
    const url = String(href || "");
    const bvidFromUrl = (url.match(/\/video\/(BV[0-9A-Za-z]{10})/) || [])[1] || "";
    const ep = (url.match(/\/bangumi\/play\/ep(\d+)/i) || [])[1] || "";
    const ss = (url.match(/\/bangumi\/play\/ss(\d+)/i) || [])[1] || "";
    const cidFromQuery = (url.match(/[?&]cid=(\d+)/) || [])[1] || "";
    return {
      bvid: String((page == null ? void 0 : page.bvid) || bvidFromUrl || ""),
      aid: (page == null ? void 0 : page.aid) != null && page.aid !== "" ? String(page.aid) : "",
      cid: (page == null ? void 0 : page.cid) != null && page.cid !== "" ? String(page.cid) : cidFromQuery,
      ep,
      ss,
      href: url
    };
  }
  function bilibiliVideoKey(identity) {
    const head = identity.bvid || (identity.ep ? `ep${identity.ep}` : identity.ss ? `ss${identity.ss}` : identity.aid ? `av${identity.aid}` : "page");
    return identity.cid ? `${head}@${identity.cid}` : head;
  }
  function readEpisodeNumber(text) {
    const match = String(text || "").match(EPISODE_HINT_PATTERN);
    return match ? Number(match[1]) : null;
  }
  function readEpisodeHint(texts) {
    for (const text of texts) {
      const episode = readEpisodeNumber(text);
      if (episode) {
        return episode;
      }
    }
    return null;
  }
  function guessSearchTitle(title) {
    return String(title || "").replace(/[_\-|｜].*哔哩哔哩.*$/u, "").replace(/_番剧.*$/u, "").replace(/第\s*\d+\s*[话話集]\s*/u, "").replace(/[-_]\s*bilibili\s*$/i, "").trim();
  }
  function normalizeBinding(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return null;
    }
    const videoSn = String(value.videoSn || "");
    if (!/^(?:nico-(?:sm|so|nm)?)?\d+$/.test(videoSn)) {
      return null;
    }
    const offset = Number(value.offset);
    const episodeNumber = Number(value.episodeNumber);
    return {
      videoSn,
      title: String(value.title || ""),
      episodeTitle: String(value.episodeTitle || ""),
      episodeNumber: Number.isFinite(episodeNumber) ? episodeNumber : void 0,
      offset: Number.isFinite(offset) ? offset : 0
    };
  }
  function readBindings(json) {
    let data;
    try {
      data = JSON.parse(json || "{}");
    } catch (e) {
      return {};
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return {};
    }
    const bindings = {};
    for (const [key, value] of Object.entries(data)) {
      const binding = normalizeBinding(value);
      if (binding) {
        bindings[key] = binding;
      }
    }
    return bindings;
  }
  function writeBindings(bindings) {
    return JSON.stringify(bindings);
  }

  // src/merge/native-item.mjs
  function toNativeItem(comment, options = {}) {
    var _a, _b;
    const text = String((_a = comment == null ? void 0 : comment.m) != null ? _a : "");
    if (!text.trim()) {
      return null;
    }
    const parts = String((_b = comment == null ? void 0 : comment.p) != null ? _b : "").split(",");
    const baseSeconds = Number(parts[0]);
    if (!Number.isFinite(baseSeconds)) {
      return null;
    }
    const offsetSeconds = Number(options.offsetSeconds) || 0;
    const seconds = Math.max(0, baseSeconds + offsetSeconds);
    const mode = Number(parts[1]) || 1;
    const color = Number(parts[2]);
    const fontSize = Number(options.fontSize) || DEFAULT_FONT_SIZE;
    const prefix = String(options.listPrefix || DEFAULT_LIST_PREFIX);
    const sourceId = String(options.sourceId || "src").replace(/[^\w-]/g, "_").slice(0, 32);
    const rawId = String(comment.sn || `${Math.round(seconds * 1e3)}_${text.length}`).replace(/[^\w.-]/g, "_").slice(0, 48);
    return {
      stime: Math.round(seconds * 1e3),
      mode,
      size: fontSize,
      color: Number.isFinite(color) ? color : 16777215,
      text,
      listText: options.prefixList === false ? text : `\u3010${prefix}\u3011${text}`,
      date: Math.floor(Date.now() / 1e3),
      weight: 10,
      pool: 0,
      dmid: `${BAHAMUT_DMID_PREFIX}${sourceId}_${rawId}`,
      attr: 0,
      animation: "",
      colorful: 0,
      oid: 0,
      dmFrom: 0,
      isRealTime: false
    };
  }
  function toNativeItems(comments, options = {}) {
    const items = [];
    for (const comment of comments || []) {
      const item = toNativeItem(comment, options);
      if (item) {
        items.push(item);
      }
    }
    items.sort((a, b) => a.stime - b.stime || String(a.dmid).localeCompare(String(b.dmid)));
    return items;
  }
  function toListRow(item, listStore) {
    var _a;
    const offsetMs = (Number((_a = listStore == null ? void 0 : listStore.mpdStore) == null ? void 0 : _a.dmStartOffset) || 0) * 1e3;
    if (item.stime < offsetMs) {
      return null;
    }
    return {
      stime: item.stime - offsetMs,
      mode: item.mode,
      size: item.size,
      color: item.color,
      text: item.listText || item.text,
      date: item.date,
      weight: item.weight,
      pool: item.pool,
      dmid: item.dmid,
      attr: item.attr,
      animation: item.animation || "",
      colorful: item.colorful || 0,
      oid: item.oid || 0,
      dmFrom: item.dmFrom || 0,
      isRealTime: !!item.isRealTime,
      rawMode: item.mode,
      id_str: String(item.dmid),
      uhash: "",
      uname: "",
      border: false,
      borderColor: 6750207,
      isHighLike: false,
      isMine: false,
      prefix: null,
      suffix: null
    };
  }

  // src/player/inject.mjs
  var ADD_CHUNK = 120;
  var LIST_CHUNK = 100;
  function getPlayerCore(page) {
    const player = page == null ? void 0 : page.player;
    if (!player) {
      return null;
    }
    let core = player.__core;
    if (typeof core === "function") {
      try {
        core = core.call(player);
      } catch (e) {
        try {
          core = core();
        } catch (e2) {
          core = null;
        }
      }
    }
    return core && typeof core === "object" ? core : null;
  }
  function getDatabase(page) {
    var _a, _b, _c, _d, _e;
    try {
      return ((_e = (_d = (_c = (_b = (_a = page == null ? void 0 : page.player) == null ? void 0 : _a.danmaku) == null ? void 0 : _b.getDanmakuX) == null ? void 0 : _c.call(_b)) == null ? void 0 : _d.manager) == null ? void 0 : _e.dataBase) || null;
    } catch (e) {
      return null;
    }
  }
  function isListStore(value) {
    return !!value && typeof value.appendDm === "function" && Array.isArray(value.allDm);
  }
  function findListStore(page) {
    var _a, _b, _c;
    const cached = (_a = page == null ? void 0 : page.__dmMergerStores) == null ? void 0 : _a.dmListStore;
    if (isListStore(cached)) {
      return cached;
    }
    const player = page == null ? void 0 : page.player;
    if (!player) {
      return null;
    }
    const seeds = [];
    const core = getPlayerCore(page);
    if (core == null ? void 0 : core.subStores) {
      seeds.push(core.subStores);
    }
    if (core) {
      seeds.push(core);
    }
    const observed = (_b = player.__ob__) == null ? void 0 : _b.value;
    if (observed) {
      seeds.push(observed);
    }
    seeds.push(player);
    const seen = /* @__PURE__ */ new WeakSet();
    const queue = seeds.map((value) => ({ value, depth: 0 }));
    while (queue.length) {
      const { value, depth } = queue.shift();
      if (!value || typeof value !== "object" || seen.has(value) || depth > 6) {
        continue;
      }
      seen.add(value);
      if (value.tag === "DmListStore" && isListStore(value)) {
        return value;
      }
      if (isListStore(value.dmListStore)) {
        return value.dmListStore;
      }
      if (isListStore((_c = value.danmakuStore) == null ? void 0 : _c.dmListStore)) {
        return value.danmakuStore.dmListStore;
      }
      let keys;
      try {
        keys = Object.keys(value);
      } catch (e) {
        continue;
      }
      for (const key of keys) {
        if (!/store|danmaku|dm|sub|state|session/i.test(key)) {
          continue;
        }
        try {
          const child = value[key];
          if (child && typeof child === "object") {
            queue.push({ value: child, depth: depth + 1 });
          }
        } catch (e) {
        }
      }
    }
    return null;
  }
  function purgeBahamutDanmaku(page) {
    var _a;
    const database = getDatabase(page);
    let removed = 0;
    if (database == null ? void 0 : database.dmArray) {
      const gone = database.dmArray.filter((item) => String((item == null ? void 0 : item.dmid) || "").startsWith(BAHAMUT_DMID_PREFIX));
      removed += gone.length;
      for (const item of gone) {
        try {
          (_a = database.remove) == null ? void 0 : _a.call(database, item.dmid);
        } catch (e) {
        }
      }
      database.dmArray = database.dmArray.filter(
        (item) => !String((item == null ? void 0 : item.dmid) || "").startsWith(BAHAMUT_DMID_PREFIX)
      );
    }
    const listStore = findListStore(page);
    if (listStore == null ? void 0 : listStore.allDm) {
      const before = listStore.allDm.length;
      const delIds = listStore.allDm.filter((item) => String((item == null ? void 0 : item.dmid) || "").startsWith(BAHAMUT_DMID_PREFIX)).map((item) => item.dmid);
      listStore.allDm = listStore.allDm.filter(
        (item) => !String((item == null ? void 0 : item.dmid) || "").startsWith(BAHAMUT_DMID_PREFIX)
      );
      removed += before - listStore.allDm.length;
      if (delIds.length && typeof listStore.setState === "function") {
        try {
          listStore.setState({
            delDmid: delIds,
            count: listStore.allDm.length,
            viewCount: listStore.allDm.length
          });
        } catch (e) {
        }
      }
    }
    return removed;
  }
  function countOnScreen(database) {
    if (!(database == null ? void 0 : database.dmArray)) {
      return 0;
    }
    return database.dmArray.filter((item) => String((item == null ? void 0 : item.dmid) || "").startsWith(BAHAMUT_DMID_PREFIX)).length;
  }
  async function yieldToUi() {
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  async function injectBahamutDanmaku(page, items) {
    const database = getDatabase(page);
    if (!database || typeof database.addList !== "function") {
      return {
        ok: false,
        reason: "no_db",
        count: (items == null ? void 0 : items.length) || 0,
        screen: 0,
        list: false
      };
    }
    purgeBahamutDanmaku(page);
    const fresh = (items || []).filter((item) => item == null ? void 0 : item.dmid);
    if (!fresh.length) {
      return { ok: true, reason: null, count: 0, screen: 0, list: !!findListStore(page) };
    }
    try {
      for (let index = 0; index < fresh.length; index += ADD_CHUNK) {
        database.addList(fresh.slice(index, index + ADD_CHUNK));
        if (fresh.length > ADD_CHUNK) {
          await yieldToUi();
        }
      }
    } catch (e) {
      return {
        ok: false,
        reason: "addList_error",
        count: fresh.length,
        screen: countOnScreen(database),
        list: false
      };
    }
    const listStore = findListStore(page);
    let list = false;
    if (listStore == null ? void 0 : listStore.allDm) {
      const existing = new Set(listStore.allDm.map((item) => String(item.dmid)));
      const rows = [];
      for (const item of fresh) {
        if (existing.has(String(item.dmid))) {
          continue;
        }
        const row = toListRow(item, listStore);
        if (!row) {
          continue;
        }
        rows.push(row);
        existing.add(String(item.dmid));
      }
      for (let index = 0; index < rows.length; index += LIST_CHUNK) {
        listStore.allDm.push(...rows.slice(index, index + LIST_CHUNK));
      }
      if (typeof listStore.setState === "function") {
        try {
          listStore.setState({
            count: listStore.allDm.length,
            viewCount: listStore.allDm.length
          });
        } catch (e) {
        }
      }
      list = rows.length > 0 || fresh.length === 0;
    }
    const screen = countOnScreen(database);
    const ok = screen > 0 || list;
    return {
      ok,
      reason: ok ? screen > 0 && !list ? "list_only_failed" : null : "inject_failed",
      count: fresh.length,
      screen,
      list
    };
  }

  // src/chinese/s2t-pairs.mjs
  var S2T_PAIRS = "\u3437\u508C\u3439\u3476\u343D\u5051\u3447\u3473\u3448\u5032\u3454\u346F\u3469\u5138\u34E5\u528F\u34F0\u5283\u3509\u529A\u358A\u565A\u359E\u558E\u360E\u361A\u36AF\u3704\u36C0\u5AB0\u36E3\u370F\u36E4\u5B4B\u37C6\u380F\u37E5\u5D7E\u384E\u5E53\u3918\u396E\u393D\u61E4\u396A\u617A\u39CF\u6386\u39D0\u3A73\u39D1\u649D\u39DF\u64D3\u39F0\u64FD\u3A2B\u3A5C\u3B4E\u68E1\u3B4F\u6932\u3B64\u6A22\u3B74\u6A2B\u3C69\u6BB0\u3C6E\u6BA8\u3CBF\u7007\u3CD4\u6FE7\u3CD5\u7061\u3CE0\u6FBE\u3CE1\u6FC4\u3CFD\u7030\u3D0B\u6F5A\u3D89\u9E02\u3DB6\u71F6\u3DBD\u7171\u3E8D\u7371\u3EC5\u74AF\u4025\u407B\u4056\u779C\u40B5\u78BD\u40C5\u78FE\u4149\u7A0F\u415F\u7A47\u41F2\u7B74\u4264\u7C54\u4336\u42B7\u4337\u7D2C\u4338\u7E33\u4339\u7D45\u433A\u42D9\u433B\u42DA\u433C\u7D90\u433D\u7DB5\u433E\u42FB\u433F\u42F9\u4340\u7E7F\u4341\u7E78\u4360\u4366\u43AC\u43B1\u43DD\u819E\u44D3\u85B5\u44D5\u85B3\u44D6\u85ED\u44E8\u7F43\u45D6\u87AE\u464C\u4661\u4653\u896C\u4723\u8A22\u4724\u9FC1\u4727\u4700\u4729\u8B8C\u4759\u8C99\u478D\u477C\u4790\u8CF0\u47E2\u8E8E\u497A\u91FE\u497D\u93FA\u497E\u4971\u4982\u4947\u4983\u942F\u4985\u9425\u4986\u9481\u49B6\u499B\u49B7\u499F\u4A44\u9766\u4BC4\u9A27\u4BC5\u4BC0\u4C9D\u4C7D\u4C9F\u9BA3\u4CA0\u9C06\u4CA1\u9C0C\u4CA2\u9C27\u4CA3\u4C77\u4D13\u9CFE\u4D14\u9D41\u4D15\u9D37\u4D16\u9D84\u4D17\u9DAA\u4D18\u9DC9\u4D19\u9E0A\u4DAE\u9F91\u4E07\u842C\u4E0E\u8207\u4E11\u919C\u4E13\u5C08\u4E1A\u696D\u4E1B\u53E2\u4E1C\u6771\u4E1D\u7D72\u4E22\u4E1F\u4E24\u5169\u4E25\u56B4\u4E27\u55AA\u4E2A\u500B\u4E30\u8C50\u4E34\u81E8\u4E3A\u7232\u4E3D\u9E97\u4E3E\u8209\u4E48\u9EBC\u4E49\u7FA9\u4E4C\u70CF\u4E50\u6A02\u4E54\u55AC\u4E60\u7FD2\u4E61\u9109\u4E66\u66F8\u4E70\u8CB7\u4E71\u4E82\u4E86\u4E86\u4E89\u722D\u4E8E\u65BC\u4E8F\u8667\u4E91\u96F2\u4E98\u4E99\u4E9A\u4E9E\u4EA7\u7522\u4EA9\u755D\u4EB2\u89AA\u4EB5\u893B\u4EB8\u56B2\u4EBF\u5104\u4EC5\u50C5\u4EC6\u50D5\u4EC7\u4EC7\u4ECE\u5F9E\u4ED1\u4F96\u4ED3\u5009\u4EEA\u5100\u4EEC\u5011\u4EF7\u50F9\u4EFF\u4EFF\u4F17\u8846\u4F18\u512A\u4F19\u5925\u4F1A\u6703\u4F1B\u50B4\u4F1E\u5098\u4F1F\u5049\u4F20\u50B3\u4F21\u4FE5\u4F23\u4FD4\u4F24\u50B7\u4F25\u5000\u4F26\u502B\u4F27\u5096\u4F2A\u50DE\u4F2B\u4F47\u4F53\u9AD4\u4F59\u9918\u4F5B\u4F5B\u4F63\u50AD\u4F65\u50C9\u4FA0\u4FE0\u4FA3\u4FB6\u4FA5\u50E5\u4FA6\u5075\u4FA7\u5074\u4FA8\u50D1\u4FA9\u5108\u4FAA\u5115\u4FAC\u5102\u4FAD\u5118\u4FCA\u4FCA\u4FE3\u4FC1\u4FE6\u5114\u4FE8\u513C\u4FE9\u5006\u4FEA\u5137\u4FEB\u5008\u4FED\u5109\u4FEE\u4FEE\u501F\u501F\u503A\u50B5\u503E\u50BE\u506C\u50AF\u507B\u50C2\u507E\u50E8\u507F\u511F\u50A4\u510E\u50A5\u513B\u50A7\u5110\u50A8\u5132\u50A9\u513A\u50F5\u50F5\u513F\u5152\u514B\u514B\u5151\u514C\u5156\u5157\u515A\u9EE8\u5170\u862D\u5173\u95DC\u5174\u8208\u5177\u5177\u5179\u8332\u517B\u990A\u517D\u7378\u5181\u56C5\u5185\u5167\u5188\u5CA1\u518C\u518A\u5199\u5BEB\u519B\u8ECD\u519C\u8FB2\u51A2\u51A2\u51AC\u51AC\u51AF\u99AE\u51B2\u885D\u51B3\u6C7A\u51B5\u6CC1\u51BB\u51CD\u51C0\u6DE8\u51C4\u60BD\u51C6\u6E96\u51C9\u6DBC\u51CC\u51CC\u51CF\u6E1B\u51D1\u6E4A\u51DB\u51DC\u51E0\u5E7E\u51E4\u9CF3\u51EB\u9CE7\u51ED\u6191\u51EF\u51F1\u51F6\u5147\u51FA\u51FA\u51FB\u64CA\u51FF\u947F\u520D\u82BB\u5212\u5283\u5218\u5289\u5219\u5247\u521A\u525B\u521B\u5275\u5220\u522A\u522B\u5225\u522C\u5257\u522D\u5244\u522E\u522E\u5236\u5236\u5239\u524E\u523D\u528A\u523E\u34E8\u523F\u528C\u5240\u5274\u5242\u5291\u5250\u526E\u5251\u528D\u5265\u525D\u5267\u5287\u529D\u52F8\u529E\u8FA6\u52A1\u52D9\u52A2\u52F1\u52A8\u52D5\u52B1\u52F5\u52B2\u52C1\u52B3\u52DE\u52BF\u52E2\u52CB\u52F3\u52DA\u52E9\u5300\u52FB\u5326\u532D\u532E\u5331\u533A\u5340\u533B\u91AB\u5343\u5343\u5347\u5347\u534E\u83EF\u534F\u5354\u5355\u55AE\u5356\u8CE3\u535C\u535C\u5360\u4F54\u5362\u76E7\u5364\u6EF7\u5367\u81E5\u536B\u885B\u5374\u537B\u5377\u5377\u537A\u5DF9\u5382\u5EE0\u5385\u5EF3\u5386\u6B77\u5389\u53B2\u538B\u58D3\u538C\u53AD\u538D\u5399\u5390\u9F8E\u5395\u5EC1\u5398\u91D0\u53A2\u5EC2\u53A3\u53B4\u53A6\u5EC8\u53A8\u5EDA\u53A9\u5EC4\u53AE\u5EDD\u53BF\u7E23\u53C1\u53C4\u53C2\u53C3\u53C6\u9749\u53C7\u9746\u53CC\u96D9\u53D1\u767C\u53D8\u8B8A\u53D9\u6558\u53E0\u758A\u53EA\u53EA\u53F0\u81FA\u53F6\u8449\u53F7\u865F\u53F9\u5606\u53FD\u5630\u5401\u7C72\u5403\u55AB\u5408\u5408\u540A\u540A\u540C\u540C\u540E\u5F8C\u5411\u5411\u5413\u5687\u5415\u5442\u5417\u55CE\u5423\u5423\u5428\u5678\u542C\u807D\u542F\u5553\u5434\u5433\u5446\u5446\u5450\u5436\u5452\u5638\u5453\u56C8\u5455\u5614\u5456\u56A6\u5457\u5504\u5458\u54E1\u5459\u54BC\u545B\u55C6\u545C\u55DA\u5468\u5468\u548F\u8A60\u5499\u56A8\u549B\u5680\u549D\u565D\u54A4\u5412\u54A8\u8AEE\u54B8\u9E79\u54BD\u54BD\u54C4\u54C4\u54CD\u97FF\u54D1\u555E\u54D2\u5660\u54D3\u5635\u54D4\u55F6\u54D5\u5666\u54D7\u8B41\u54D9\u5672\u54DC\u568C\u54DD\u5665\u54DF\u55B2\u5507\u8123\u551B\u561C\u551D\u55CA\u5520\u562E\u5521\u5562\u5522\u55E9\u5524\u559A\u5567\u5616\u556C\u55C7\u556D\u56C0\u556E\u9F67\u556F\u5613\u5570\u56C9\u5574\u563D\u5578\u562F\u5582\u5582\u55B7\u5674\u55BD\u560D\u55BE\u56B3\u55EB\u56C1\u55F3\u566F\u5618\u5653\u5624\u56B6\u5631\u56D1\u565C\u5695\u566A\u566A\u56A3\u56C2\u56DE\u56DE\u56E2\u5718\u56ED\u5712\u56F0\u56F0\u56F1\u56EA\u56F4\u570D\u56F5\u5707\u56FD\u570B\u56FE\u5716\u5706\u5713\u5723\u8056\u5739\u58D9\u573A\u5834\u574F\u58DE\u5750\u5750\u5757\u584A\u575A\u5805\u575B\u58C7\u575C\u58E2\u575D\u58E9\u575E\u5862\u575F\u58B3\u5760\u589C\u576F\u576F\u5784\u58DF\u5785\u58E0\u5786\u58DA\u5792\u58D8\u57A6\u58BE\u57A9\u580A\u57AB\u588A\u57AD\u57E1\u57AF\u58B6\u57B1\u58CB\u57B2\u584F\u57B4\u5816\u57D8\u5852\u57D9\u58CE\u57DA\u581D\u5811\u5879\u5815\u58AE\u5824\u5824\u5846\u58EA\u5899\u7246\u58EE\u58EF\u58F0\u8072\u58F3\u6BBC\u58F6\u58FA\u58F8\u58FC\u5904\u8655\u5907\u5099\u590D\u5FA9\u591F\u5920\u592B\u592B\u5934\u982D\u5938\u8A87\u5939\u593E\u593A\u596A\u5941\u5969\u5942\u5950\u594B\u596E\u5956\u734E\u5965\u5967\u5978\u5978\u5986\u599D\u5987\u5A66\u5988\u5ABD\u59A9\u5AF5\u59AA\u5AD7\u59AB\u5B00\u59D7\u59CD\u59DC\u59DC\u59F9\u597C\u5A04\u5A41\u5A05\u5A6D\u5A06\u5B08\u5A07\u5B0C\u5A08\u5B4C\u5A18\u5A18\u5A31\u5A1B\u5A32\u5AA7\u5A34\u5AFA\u5A73\u5AFF\u5A74\u5B30\u5A75\u5B0B\u5A76\u5B38\u5AAA\u5ABC\u5AAD\u5B03\u5AD2\u5B21\u5AD4\u5B2A\u5AF1\u5B19\u5B37\u5B24\u5B59\u5B6B\u5B66\u5B78\u5B6A\u5B7F\u5B81\u5BE7\u5B83\u5B83\u5B9D\u5BF6\u5B9E\u5BE6\u5BA0\u5BF5\u5BA1\u5BE9\u5BAA\u61B2\u5BAB\u5BAE\u5BB6\u5BB6\u5BBD\u5BEC\u5BBE\u8CD3\u5BDD\u5BE2\u5BF9\u5C0D\u5BFB\u5C0B\u5BFC\u5C0E\u5BFF\u58FD\u5C06\u5C07\u5C14\u723E\u5C18\u5875\u5C1D\u5617\u5C27\u582F\u5C34\u5C37\u5C38\u5C4D\u5C3D\u76E1\u5C40\u5C40\u5C42\u5C64\u5C43\u5C53\u5C49\u5C5C\u5C4A\u5C46\u5C5E\u5C6C\u5C61\u5C62\u5C66\u5C68\u5C7F\u5DBC\u5C81\u6B72\u5C82\u8C48\u5C96\u5D87\u5C97\u5D17\u5C98\u5CF4\u5C9A\u5D50\u5C9B\u5CF6\u5CA9\u5DD6\u5CAD\u5DBA\u5CB3\u5DBD\u5CBD\u5D2C\u5CBF\u5DCB\u5CC3\u5DA8\u5CC4\u5DA7\u5CE1\u5CFD\u5CE3\u5DA2\u5CE4\u5DA0\u5CE5\u5D22\u5CE6\u5DD2\u5CF0\u5CEF\u5D02\u5D97\u5D03\u5D0D\u5D04\u5DAE\u5D2D\u5D84\u5D58\u5DB8\u5D5A\u5D94\u5D5D\u5D81\u5DC5\u5DD4\u5DE8\u5DE8\u5DE9\u978F\u5DEF\u5DF0\u5E01\u5E63\u5E03\u5E03\u5E05\u5E25\u5E08\u5E2B\u5E0F\u5E43\u5E10\u5E33\u5E18\u7C3E\u5E1C\u5E5F\u5E26\u5E36\u5E27\u5E40\u5E2D\u5E2D\u5E2E\u5E6B\u5E31\u5E6C\u5E3B\u5E58\u5E3C\u5E57\u5E42\u51AA\u5E72\u5E79\u5E76\u4E26\u5E78\u5E78\u5E7F\u5EE3\u5E84\u838A\u5E86\u6176\u5E8A\u7240\u5E90\u5EEC\u5E91\u5EE1\u5E93\u5EAB\u5E94\u61C9\u5E99\u5EDF\u5E9E\u9F90\u5E9F\u5EE2\u5EB5\u5EB5\u5EBC\u5ECE\u5EEA\u5EE9\u5F00\u958B\u5F02\u7570\u5F03\u68C4\u5F11\u5F12\u5F20\u5F35\u5F25\u5F4C\u5F26\u5F26\u5F2A\u5F33\u5F2F\u5F4E\u5F39\u5F48\u5F3A\u5F37\u5F52\u6B78\u5F53\u7576\u5F55\u9304\u5F5F\u5F60\u5F66\u5F65\u5F68\u5F72\u5F69\u5F69\u5F7B\u5FB9\u5F81\u5FB5\u5F84\u5F91\u5F95\u5FA0\u5FA1\u5FA1\u5FC6\u61B6\u5FCF\u61FA\u5FD7\u5FD7\u5FE7\u6182\u5FF5\u5FF5\u5FFE\u613E\u6000\u61F7\u6001\u614B\u6002\u616B\u6003\u61AE\u6004\u616A\u6005\u60B5\u6006\u6134\u601C\u6190\u603B\u7E3D\u603C\u61DF\u603F\u61CC\u604B\u6200\u6052\u6046\u6064\u6064\u6073\u61C7\u6076\u60E1\u6078\u615F\u6079\u61E8\u607A\u6137\u607B\u60FB\u607C\u60F1\u607D\u60F2\u60A6\u6085\u60AB\u6128\u60AC\u61F8\u60AD\u6173\u60AE\u609E\u60AF\u61AB\u60CA\u9A5A\u60E7\u61FC\u60E8\u6158\u60E9\u61F2\u60EB\u618A\u60EC\u611C\u60ED\u615A\u60EE\u619A\u60EF\u6163\u6108\u6108\u6120\u614D\u6124\u61A4\u6126\u6192\u613F\u9858\u6151\u61FE\u616D\u6196\u61D1\u61E3\u61D2\u61F6\u61D4\u61CD\u6206\u6207\u620B\u6214\u620F\u6232\u6217\u6227\u6218\u6230\u621A\u621A\u622C\u6229\u622F\u6231\u6237\u6236\u6247\u6247\u624D\u624D\u624E\u624E\u6251\u64B2\u6258\u6258\u6263\u6263\u6267\u57F7\u6269\u64F4\u626A\u636B\u626B\u6383\u626C\u63DA\u6270\u64FE\u6298\u6298\u629A\u64AB\u629B\u62CB\u629F\u6476\u62A0\u6473\u62A1\u6384\u62A2\u6436\u62A4\u8B77\u62A5\u5831\u62B5\u62B5\u62C5\u64D4\u62D0\u62D0\u62DF\u64EC\u62E2\u650F\u62E3\u63C0\u62E5\u64C1\u62E6\u6514\u62E7\u64F0\u62E8\u64A5\u62E9\u64C7\u62FF\u62FF\u6302\u639B\u631A\u646F\u631B\u6523\u631C\u6397\u631D\u64BE\u631E\u64BB\u631F\u633E\u6320\u6493\u6321\u64CB\u6322\u649F\u6323\u6399\u6324\u64E0\u6325\u63EE\u6326\u648F\u6328\u6328\u633D\u633D\u6346\u6346\u634D\u634D\u635D\u6329\u635E\u6488\u635F\u640D\u6361\u64BF\u6362\u63DB\u6363\u6417\u636E\u64DA\u63B3\u64C4\u63B4\u6451\u63B7\u64F2\u63B8\u64A3\u63BA\u647B\u63BC\u645C\u63FD\u652C\u63FE\u6435\u63FF\u64B3\u6400\u6519\u6401\u64F1\u6402\u645F\u6404\u63EF\u6405\u652A\u641C\u641C\u643A\u651C\u6444\u651D\u6445\u6504\u6446\u64FA\u6447\u6416\u6448\u64EF\u644A\u6524\u6484\u6516\u6491\u6490\u64B5\u6506\u64B7\u64F7\u64B8\u64FC\u64BA\u651B\u64DC\u3A75\u64DE\u64FB\u6512\u6522\u654C\u6575\u655A\u6553\u655B\u6582\u6569\u6586\u6570\u6578\u658B\u9F4B\u6593\u6595\u6597\u9B25\u65A4\u65A4\u65A9\u65AC\u65AB\u65AB\u65AD\u65B7\u65CB\u65CB\u65E0\u7121\u65E7\u820A\u65F6\u6642\u65F7\u66E0\u65F8\u6698\u6606\u6606\u6619\u66C7\u6635\u66B1\u663C\u665D\u663D\u66E8\u663E\u986F\u664B\u6649\u6652\u66EC\u6653\u66C9\u6654\u66C4\u6655\u6688\u6656\u6689\u6682\u66AB\u6697\u6697\u66A7\u66D6\u66F2\u66F2\u672D\u672D\u672F\u8853\u6731\u6731\u6734\u6A38\u673A\u6A5F\u6740\u6BBA\u6742\u96DC\u6743\u6B0A\u6746\u6746\u6760\u69D3\u6761\u689D\u6765\u4F86\u6768\u694A\u6769\u69AA\u676F\u676F\u6770\u5091\u677E\u677E\u677F\u677F\u6781\u6975\u6784\u69CB\u679C\u679C\u679E\u6A05\u67A2\u6A1E\u67A3\u68D7\u67A5\u6AEA\u67A7\u6898\u67A8\u68D6\u67AA\u69CD\u67AB\u6953\u67AD\u689F\u67DC\u6AC3\u67E0\u6AB8\u67FD\u6A89\u6800\u6894\u6805\u67F5\u6807\u6A19\u6808\u68E7\u6809\u6ADB\u680A\u6AF3\u680B\u68DF\u680C\u6AE8\u680E\u6ADF\u680F\u6B04\u6811\u6A39\u6816\u68F2\u6817\u6817\u6837\u6A23\u6838\u6838\u683E\u6B12\u6860\u690F\u6861\u6A48\u6862\u6968\u6863\u6A94\u6864\u69BF\u6865\u6A4B\u6866\u6A3A\u6867\u6A9C\u6868\u69F3\u6869\u6A01\u686A\u6A33\u6881\u6881\u68A6\u5922\u68BC\u6AAE\u68BE\u68F6\u68BF\u69E4\u68C0\u6AA2\u68C1\u68B2\u68C2\u6B1E\u68F1\u68F1\u6901\u69E8\u691D\u69FC\u691F\u6ADD\u6920\u69E7\u6922\u69F6\u6924\u6B0F\u692B\u6A3F\u692D\u6A62\u692E\u69EE\u697C\u6A13\u6984\u6B16\u6985\u69B2\u6987\u6AEC\u6988\u6ADA\u6989\u6AF8\u699D\u6A27\u69DA\u6A9F\u69DB\u6ABB\u69DF\u6AB3\u69E0\u6AE7\u6A2A\u6A6B\u6A2F\u6AA3\u6A31\u6AFB\u6A65\u6AEB\u6A71\u6AE5\u6A79\u6AD3\u6A7C\u6ADE\u6A97\u6A97\u6AA9\u6A81\u6B22\u6B61\u6B24\u6B5F\u6B27\u6B50\u6B32\u6B32\u6B7C\u6BB2\u6B81\u6B7F\u6B87\u6BA4\u6B8B\u6B98\u6B92\u6B9E\u6B93\u6BAE\u6B9A\u6BAB\u6BA1\u6BAF\u6BB4\u6BC6\u6BC1\u6BC0\u6BC2\u8F42\u6BD5\u7562\u6BD9\u6583\u6BE1\u6C08\u6BF5\u6BFF\u6C07\u6C0C\u6C14\u6C23\u6C22\u6C2B\u6C29\u6C2C\u6C32\u6C33\u6C47\u532F\u6C49\u6F22\u6C64\u6E6F\u6C79\u6D36\u6C84\u6F90\u6C88\u6C88\u6C9F\u6E9D\u6CA1\u6C92\u6CA3\u7043\u6CA4\u6F1A\u6CA5\u701D\u6CA6\u6DEA\u6CA7\u6EC4\u6CA8\u6E22\u6CA9\u6F59\u6CAA\u6EEC\u6CBE\u6CBE\u6CDB\u6CDB\u6CDE\u6FD8\u6CE8\u6CE8\u6CEA\u6DDA\u6CF6\u6FA9\u6CF7\u7027\u6CF8\u7018\u6CFA\u6FFC\u6CFB\u7009\u6CFC\u6F51\u6CFD\u6FA4\u6CFE\u6D87\u6D01\u6F54\u6D12\u7051\u6D3C\u7AAA\u6D43\u6D79\u6D45\u6DFA\u6D46\u6F3F\u6D47\u6F86\u6D48\u6E5E\u6D49\u6EAE\u6D4A\u6FC1\u6D4B\u6E2C\u6D4D\u6FAE\u6D4E\u6FDF\u6D4F\u700F\u6D50\u6EFB\u6D51\u6E3E\u6D52\u6EF8\u6D53\u6FC3\u6D54\u6F6F\u6D55\u6FDC\u6D5A\u6D5A\u6D82\u5857\u6D8C\u6E67\u6D9A\u6D97\u6D9B\u6FE4\u6D9D\u6F87\u6D9E\u6DF6\u6D9F\u6F23\u6DA0\u6F7F\u6DA1\u6E26\u6DA2\u6EB3\u6DA3\u6E19\u6DA4\u6ECC\u6DA6\u6F64\u6DA7\u6F97\u6DA8\u6F32\u6DA9\u6F80\u6DC0\u6FB1\u6E0A\u6DF5\u6E0C\u6DE5\u6E0D\u6F2C\u6E0E\u7006\u6E10\u6F38\u6E11\u6FA0\u6E14\u6F01\u6E16\u700B\u6E17\u6EF2\u6E29\u6EAB\u6E38\u904A\u6E7E\u7063\u6E7F\u6EBC\u6E81\u6FDA\u6E83\u6F70\u6E85\u6FFA\u6E86\u6F35\u6E87\u6F0A\u6EAA\u6EAA\u6ED7\u6F77\u6EDA\u6EFE\u6EDE\u6EEF\u6EDF\u7069\u6EE0\u7044\u6EE1\u6EFF\u6EE2\u7005\u6EE4\u6FFE\u6EE5\u6FEB\u6EE6\u7064\u6EE8\u6FF1\u6EE9\u7058\u6EEA\u6FA6\u6F13\u6F13\u6F46\u7020\u6F47\u701F\u6F4B\u7032\u6F4D\u6FF0\u6F5C\u6F5B\u6F74\u7026\u6F84\u6F84\u6F9B\u7002\u6F9C\u703E\u6FD1\u7028\u6FD2\u7015\u704F\u705D\u706D\u6EC5\u706F\u71C8\u7075\u9748\u7076\u7AC8\u707E\u707D\u707F\u71E6\u7080\u716C\u7089\u7210\u7096\u71C9\u709C\u7152\u709D\u7197\u70B9\u9EDE\u70BC\u7149\u70BD\u71BE\u70C1\u720D\u70C2\u721B\u70C3\u70F4\u70DB\u71ED\u70DF\u7159\u70E6\u7169\u70E7\u71D2\u70E8\u71C1\u70E9\u71F4\u70EB\u71D9\u70EC\u71FC\u70ED\u71B1\u7115\u7165\u7116\u71DC\u7118\u71FE\u7130\u7130\u7174\u7185\u718F\u71FB\u7231\u611B\u7237\u723A\u724D\u7258\u7266\u729B\u7275\u727D\u727A\u72A7\u728A\u72A2\u72B6\u72C0\u72B7\u7377\u72B8\u7341\u72B9\u7336\u72C8\u72FD\u72DD\u736E\u72DE\u7370\u72EC\u7368\u72ED\u72F9\u72EE\u7345\u72EF\u736A\u72F0\u7319\u72F1\u7344\u72F2\u733B\u72F8\u72F8\u7303\u736B\u730E\u7375\u7315\u737C\u7321\u7380\u732A\u8C6C\u732B\u8C93\u732C\u875F\u732E\u737B\u736D\u737A\u7391\u74A3\u7399\u74B5\u739A\u7452\u739B\u746A\u73A9\u73A9\u73AE\u744B\u73AF\u74B0\u73B0\u73FE\u73B1\u7472\u73BA\u74BD\u73D0\u743A\u73D1\u74CF\u73F0\u74AB\u73F2\u743F\u7405\u7405\u740E\u74A1\u740F\u7489\u7410\u7463\u743C\u74CA\u7476\u7464\u7477\u74A6\u7478\u74B8\u7487\u7487\u748E\u74D4\u74D2\u74DA\u74EE\u7515\u74EF\u750C\u7535\u96FB\u753B\u756B\u7545\u66A2\u7574\u7587\u7596\u7664\u7597\u7642\u759F\u7627\u75A0\u7658\u75A1\u760D\u75AC\u7667\u75AD\u7632\u75AE\u7621\u75AF\u760B\u75B1\u76B0\u75B4\u75FE\u75C7\u75C7\u75C8\u7670\u75C9\u75D9\u75D2\u7662\u75D6\u7602\u75E8\u7646\u75EA\u7613\u75EB\u7647\u75F4\u7661\u7605\u7649\u7606\u762E\u7617\u761E\u7618\u763B\u762A\u765F\u762B\u7671\u763E\u766E\u763F\u766D\u765E\u7669\u7663\u766C\u766B\u7672\u7682\u7681\u7691\u769A\u76B1\u76BA\u76B2\u76B8\u76CF\u76DE\u76D0\u9E7D\u76D1\u76E3\u76D6\u84CB\u76D7\u76DC\u76D8\u76E4\u770D\u7798\u7726\u7725\u772C\u77D3\u7741\u775C\u7750\u775E\u7751\u77BC\u7786\u77B6\u7792\u779E\u77A9\u77DA\u77E9\u77E9\u77EB\u77EF\u77F6\u78EF\u77FE\u792C\u77FF\u7926\u7800\u78AD\u7801\u78BC\u7816\u78DA\u7817\u7868\u781A\u786F\u781C\u78B8\u783A\u792A\u783B\u7931\u783E\u792B\u7840\u790E\u7841\u785C\u7855\u78A9\u7856\u7864\u7857\u78FD\u7859\u78D1\u785A\u7904\u786E\u78BA\u7875\u78E0\u7877\u7877\u788D\u7919\u789B\u78E7\u789C\u78E3\u78B1\u9E7C\u793C\u79AE\u7943\u79A1\u794E\u7995\u7962\u79B0\u796F\u798E\u7977\u79B1\u7978\u798D\u7980\u7A1F\u7984\u797F\u7985\u79AA\u79BB\u96E2\u79C1\u79C1\u79C3\u79BF\u79C6\u7A08\u79CB\u79CB\u79CD\u7A2E\u79D8\u7955\u79EF\u7A4D\u79F0\u7A31\u79FD\u7A62\u79FE\u7A60\u7A06\u7A6D\u7A0E\u7A05\u7A23\u7A4C\u7A33\u7A69\u7A51\u7A61\u7A57\u7A57\u7A5E\u7A6D\u7A77\u7AAE\u7A83\u7ACA\u7A8D\u7AC5\u7A8E\u7AB5\u7A91\u7AAF\u7A9C\u7AC4\u7A9D\u7AA9\u7AA5\u7ABA\u7AA6\u7AC7\u7AAD\u7AB6\u7AD6\u8C4E\u7ADE\u7AF6\u7B03\u7BE4\u7B0B\u7B4D\u7B14\u7B46\u7B15\u7B67\u7B3A\u7B8B\u7B3C\u7C60\u7B3E\u7C69\u7B51\u7BC9\u7B5A\u7BF3\u7B5B\u7BE9\u7B5C\u7C39\u7B5D\u7B8F\u7B71\u7B71\u7B79\u7C4C\u7B7C\u7BD4\u7B7E\u7C64\u7B7F\u7BE0\u7B80\u7C21\u7B93\u7C59\u7BA6\u7C00\u7BA7\u7BCB\u7BA8\u7C5C\u7BA9\u7C6E\u7BAA\u7C1E\u7BAB\u7C2B\u7BD1\u7C23\u7BD3\u7C0D\u7BEE\u7C43\u7BEF\u7C5B\u7BF1\u7C6C\u7C16\u7C6A\u7C41\u7C5F\u7C74\u7CF4\u7C7B\u985E\u7C7C\u79C8\u7C9C\u7CF6\u7C9D\u7CF2\u7CA4\u7CB5\u7CAA\u7CDE\u7CAE\u7CE7\u7CBD\u7CC9\u7CC1\u7CDD\u7CC7\u9931\u7CCA\u7CCA\u7CCD\u9908\u7CFB\u7CFB\u7D27\u7DCA\u7D2F\u7D2F\u7D77\u7E36\u7DFC\u7E15\u7E06\u7DEA\u7E9F\u7CF9\u7EA0\u7CFE\u7EA1\u7D06\u7EA2\u7D05\u7EA3\u7D02\u7EA4\u7E96\u7EA5\u7D07\u7EA6\u7D04\u7EA7\u7D1A\u7EA8\u7D08\u7EA9\u7E8A\u7EAA\u7D00\u7EAB\u7D09\u7EAC\u7DEF\u7EAD\u7D1C\u7EAE\u7D18\u7EAF\u7D14\u7EB0\u7D15\u7EB1\u7D17\u7EB2\u7DB1\u7EB3\u7D0D\u7EB4\u7D1D\u7EB5\u7E31\u7EB6\u7DB8\u7EB7\u7D1B\u7EB8\u7D19\u7EB9\u7D0B\u7EBA\u7D21\u7EBB\u7D35\u7EBC\u7D16\u7EBD\u7D10\u7EBE\u7D13\u7EBF\u7DDA\u7EC0\u7D3A\u7EC1\u7D32\u7EC2\u7D31\u7EC3\u7DF4\u7EC4\u7D44\u7EC5\u7D33\u7EC6\u7D30\u7EC7\u7E54\u7EC8\u7D42\u7EC9\u7E10\u7ECA\u7D46\u7ECB\u7D3C\u7ECC\u7D40\u7ECD\u7D39\u7ECE\u7E79\u7ECF\u7D93\u7ED0\u7D3F\u7ED1\u7D81\u7ED2\u7D68\u7ED3\u7D50\u7ED4\u7D5D\u7ED5\u7E5E\u7ED6\u7D70\u7ED7\u7D4E\u7ED8\u7E6A\u7ED9\u7D66\u7EDA\u7D62\u7EDB\u7D73\u7EDC\u7D61\u7EDD\u7D55\u7EDE\u7D5E\u7EDF\u7D71\u7EE0\u7D86\u7EE1\u7D83\u7EE2\u7D79\u7EE3\u7E61\u7EE4\u7D8C\u7EE5\u7D8F\u7EE6\u7D5B\u7EE7\u7E7C\u7EE8\u7D88\u7EE9\u7E3E\u7EEA\u7DD2\u7EEB\u7DBE\u7EEC\u7DD3\u7EED\u7E8C\u7EEE\u7DBA\u7EEF\u7DCB\u7EF0\u7DBD\u7EF1\u979D\u7EF2\u7DC4\u7EF3\u7E69\u7EF4\u7DAD\u7EF5\u7DBF\u7EF6\u7DAC\u7EF7\u7E43\u7EF8\u7DA2\u7EF9\u7DAF\u7EFA\u7DB9\u7EFB\u7DA3\u7EFC\u7D9C\u7EFD\u7DBB\u7EFE\u7DB0\u7EFF\u7DA0\u7F00\u7DB4\u7F01\u7DC7\u7F02\u7DD9\u7F03\u7DD7\u7F04\u7DD8\u7F05\u7DEC\u7F06\u7E9C\u7F07\u7DF9\u7F08\u7DF2\u7F09\u7DDD\u7F0A\u7E15\u7F0B\u7E62\u7F0C\u7DE6\u7F0D\u7D9E\u7F0E\u7DDE\u7F0F\u7DF6\u7F10\u7DDA\u7F11\u7DF1\u7F12\u7E0B\u7F13\u7DE9\u7F14\u7DE0\u7F15\u7E37\u7F16\u7DE8\u7F17\u7DE1\u7F18\u7DE3\u7F19\u7E09\u7F1A\u7E1B\u7F1B\u7E1F\u7F1C\u7E1D\u7F1D\u7E2B\u7F1E\u7E17\u7F1F\u7E1E\u7F20\u7E8F\u7F21\u7E2D\u7F22\u7E0A\u7F23\u7E11\u7F24\u7E7D\u7F25\u7E39\u7F26\u7E35\u7F27\u7E32\u7F28\u7E93\u7F29\u7E2E\u7F2A\u7E46\u7F2B\u7E45\u7F2C\u7E88\u7F2D\u7E5A\u7F2E\u7E55\u7F2F\u7E52\u7F30\u7E6E\u7F31\u7E7E\u7F32\u7E70\u7F33\u7E6F\u7F34\u7E73\u7F35\u7E98\u7F42\u7F4C\u7F51\u7DB2\u7F57\u7F85\u7F5A\u7F70\u7F62\u7F77\u7F74\u7F86\u7F81\u7F88\u7F9F\u7FA5\u7FA1\u7FA8\u7FA4\u7FA3\u7FD8\u7FF9\u7FD9\u7FFD\u7FDA\u7FEC\u8007\u8007\u8022\u802E\u8027\u802C\u8038\u8073\u803B\u6065\u8042\u8076\u804B\u807E\u804C\u8077\u804D\u8079\u8054\u806F\u8069\u8075\u806A\u8070\u8083\u8085\u80A0\u8178\u80A4\u819A\u80AE\u9AAF\u80B4\u991A\u80BE\u814E\u80BF\u816B\u80C0\u8139\u80C1\u8105\u80C4\u80C4\u80C6\u81BD\u80CC\u80CC\u80DC\u52DD\u80E1\u80E1\u80E7\u6727\u80E8\u8156\u80EA\u81DA\u80EB\u811B\u80F6\u81A0\u8109\u8108\u810D\u81BE\u810F\u9AD2\u8110\u81CD\u8111\u8166\u8113\u81BF\u8114\u81E0\u811A\u8173\u8131\u812B\u8136\u8161\u8138\u81C9\u814A\u81D8\u814C\u9183\u8158\u8195\u816D\u9F76\u817B\u81A9\u817C\u9766\u817D\u8183\u817E\u9A30\u8191\u81CF\u81BB\u7FB6\u81DC\u81E2\u81F4\u81F4\u8206\u8F3F\u820D\u820D\u8223\u8264\u8230\u8266\u8231\u8259\u823B\u826B\u8270\u8271\u8273\u8C54\u827A\u85DD\u8282\u7BC0\u8288\u7F8B\u8297\u858C\u829C\u856A\u82A6\u8606\u82B8\u82B8\u82C1\u84EF\u82C7\u8466\u82C8\u85F6\u82CB\u83A7\u82CC\u8407\u82CD\u84BC\u82CE\u82E7\u82CF\u8607\u82D4\u82D4\u82E7\u85B4\u82F9\u860B\u8303\u7BC4\u830E\u8396\u830F\u8622\u8311\u8526\u8314\u584B\u8315\u7162\u8327\u7E6D\u8346\u834A\u8350\u85A6\u8359\u8598\u835A\u83A2\u835B\u8558\u835C\u84FD\u835D\u8434\u835E\u854E\u835F\u8588\u8360\u85BA\u8361\u8569\u8363\u69AE\u8364\u8477\u8365\u6ECE\u8366\u7296\u8367\u7192\u8368\u8541\u8369\u85CE\u836A\u84C0\u836B\u852D\u836C\u8552\u836D\u8452\u836E\u8464\u836F\u85E5\u8385\u849E\u83B1\u840A\u83B2\u84EE\u83B3\u8494\u83B4\u8435\u83B6\u859F\u83B7\u7372\u83B8\u8555\u83B9\u7469\u83BA\u9DAF\u83BC\u84F4\u841A\u8600\u841D\u863F\u8424\u87A2\u8425\u71DF\u8426\u7E08\u8427\u856D\u8428\u85A9\u8471\u8525\u8480\u8495\u8487\u8546\u8489\u8562\u848B\u8523\u848C\u851E\u848F\u919F\u8499\u8499\u84DD\u85CD\u84DF\u858A\u84E0\u863A\u84E3\u8577\u84E5\u93A3\u84E6\u9A40\u8502\u8646\u8511\u8511\u8537\u8594\u8539\u861E\u853A\u85FA\u853C\u85F9\u8570\u8580\u8572\u8604\u8574\u860A\u85AE\u85EA\u85D3\u861A\u85E4\u85E4\u85F4\u860A\u8616\u6AF1\u864F\u865C\u8651\u616E\u865A\u865B\u866B\u87F2\u866C\u866F\u866E\u87E3\u8671\u8768\u867D\u96D6\u867E\u8766\u867F\u8806\u8680\u8755\u8681\u87FB\u8682\u879E\u8683\u8801\u8695\u8836\u869D\u8814\u86AC\u8706\u86CA\u8831\u86CE\u8823\u86CF\u87F6\u86EE\u883B\u86F0\u87C4\u86F1\u86FA\u86F2\u87EF\u86F3\u8784\u86F4\u8810\u8715\u86FB\u8717\u8778\u8721\u881F\u8747\u8805\u8748\u87C8\u8749\u87EC\u874E\u880D\u877C\u87BB\u877E\u8811\u8780\u87BF\u87A8\u87CE\u87CF\u8828\u8845\u91C1\u8854\u929C\u8865\u88DC\u8868\u8868\u886C\u896F\u886E\u889E\u8884\u8956\u8885\u5ACB\u8886\u8918\u889C\u896A\u88AD\u8972\u88AF\u894F\u88C5\u88DD\u88C6\u8960\u88C8\u890C\u88E2\u8933\u88E3\u895D\u88E4\u8932\u88E5\u8949\u891B\u8938\u8934\u8964\u8955\u8974\u89C1\u898B\u89C2\u89C0\u89C3\u898E\u89C4\u898F\u89C5\u8993\u89C6\u8996\u89C7\u8998\u89C8\u89BD\u89C9\u89BA\u89CA\u89AC\u89CB\u89A1\u89CC\u89BF\u89CD\u89A5\u89CE\u89A6\u89CF\u89AF\u89D0\u89B2\u89D1\u89B7\u89DE\u89F4\u89E6\u89F8\u89EF\u89F6\u8A1A\u8ABE\u8A5F\u8B8B\u8A89\u8B7D\u8A8A\u8B04\u8BA0\u8A01\u8BA1\u8A08\u8BA2\u8A02\u8BA3\u8A03\u8BA4\u8A8D\u8BA5\u8B4F\u8BA6\u8A10\u8BA7\u8A0C\u8BA8\u8A0E\u8BA9\u8B93\u8BAA\u8A15\u8BAB\u8A16\u8BAC\u8A17\u8BAD\u8A13\u8BAE\u8B70\u8BAF\u8A0A\u8BB0\u8A18\u8BB1\u8A12\u8BB2\u8B1B\u8BB3\u8AF1\u8BB4\u8B33\u8BB5\u8A4E\u8BB6\u8A1D\u8BB7\u8A25\u8BB8\u8A31\u8BB9\u8A1B\u8BBA\u8AD6\u8BBB\u8A29\u8BBC\u8A1F\u8BBD\u8AF7\u8BBE\u8A2D\u8BBF\u8A2A\u8BC0\u8A23\u8BC1\u8B49\u8BC2\u8A41\u8BC3\u8A36\u8BC4\u8A55\u8BC5\u8A5B\u8BC6\u8B58\u8BC7\u8A57\u8BC8\u8A50\u8BC9\u8A34\u8BCA\u8A3A\u8BCB\u8A46\u8BCC\u8B05\u8BCD\u8A5E\u8BCE\u8A58\u8BCF\u8A54\u8BD0\u8A56\u8BD1\u8B6F\u8BD2\u8A52\u8BD3\u8A86\u8BD4\u8A84\u8BD5\u8A66\u8BD6\u8A7F\u8BD7\u8A69\u8BD8\u8A70\u8BD9\u8A7C\u8BDA\u8AA0\u8BDB\u8A85\u8BDC\u8A75\u8BDD\u8A71\u8BDE\u8A95\u8BDF\u8A6C\u8BE0\u8A6E\u8BE1\u8A6D\u8BE2\u8A62\u8BE3\u8A63\u8BE4\u8ACD\u8BE5\u8A72\u8BE6\u8A73\u8BE7\u8A6B\u8BE8\u8AE2\u8BE9\u8A61\u8BEA\u8B78\u8BEB\u8AA1\u8BEC\u8AA3\u8BED\u8A9E\u8BEE\u8A9A\u8BEF\u8AA4\u8BF0\u8AA5\u8BF1\u8A98\u8BF2\u8AA8\u8BF3\u8A91\u8BF4\u8AAA\u8BF5\u8AA6\u8BF6\u8A92\u8BF7\u8ACB\u8BF8\u8AF8\u8BF9\u8ACF\u8BFA\u8AFE\u8BFB\u8B80\u8BFC\u8AD1\u8BFD\u8AB9\u8BFE\u8AB2\u8BFF\u8AC9\u8C00\u8ADB\u8C01\u8AB0\u8C02\u8AD7\u8C03\u8ABF\u8C04\u8AC2\u8C05\u8AD2\u8C06\u8AC4\u8C07\u8AB6\u8C08\u8AC7\u8C09\u8B85\u8C0A\u8ABC\u8C0B\u8B00\u8C0C\u8AF6\u8C0D\u8ADC\u8C0E\u8B0A\u8C0F\u8AEB\u8C10\u8AE7\u8C11\u8B14\u8C12\u8B01\u8C13\u8B02\u8C14\u8AE4\u8C15\u8AED\u8C16\u8AFC\u8C17\u8B92\u8C18\u8AEE\u8C19\u8AF3\u8C1A\u8AFA\u8C1B\u8AE6\u8C1C\u8B0E\u8C1D\u8ADE\u8C1E\u8ADD\u8C1F\u8B28\u8C20\u8B9C\u8C21\u8B16\u8C22\u8B1D\u8C23\u8B20\u8C24\u8B17\u8C25\u8AE1\u8C26\u8B19\u8C27\u8B10\u8C28\u8B39\u8C29\u8B3E\u8C2A\u8B2B\u8C2B\u8B7E\u8C2C\u8B2C\u8C2D\u8B5A\u8C2E\u8B56\u8C2F\u8B59\u8C30\u8B95\u8C31\u8B5C\u8C32\u8B4E\u8C33\u8B9E\u8C34\u8B74\u8C35\u8B6B\u8C36\u8B96\u8C37\u8C37\u8C46\u8C46\u8C61\u8C61\u8C6E\u8C76\u8D1D\u8C9D\u8D1E\u8C9E\u8D1F\u8CA0\u8D20\u8C9F\u8D21\u8CA2\u8D22\u8CA1\u8D23\u8CAC\u8D24\u8CE2\u8D25\u6557\u8D26\u8CEC\u8D27\u8CA8\u8D28\u8CEA\u8D29\u8CA9\u8D2A\u8CAA\u8D2B\u8CA7\u8D2C\u8CB6\u8D2D\u8CFC\u8D2E\u8CAF\u8D2F\u8CAB\u8D30\u8CB3\u8D31\u8CE4\u8D32\u8CC1\u8D33\u8CB0\u8D34\u8CBC\u8D35\u8CB4\u8D36\u8CBA\u8D37\u8CB8\u8D38\u8CBF\u8D39\u8CBB\u8D3A\u8CC0\u8D3B\u8CBD\u8D3C\u8CCA\u8D3D\u8D04\u8D3E\u8CC8\u8D3F\u8CC4\u8D40\u8CB2\u8D41\u8CC3\u8D42\u8CC2\u8D43\u8D13\u8D44\u8CC7\u8D45\u8CC5\u8D46\u8D10\u8D47\u8CD5\u8D48\u8CD1\u8D49\u8CDA\u8D4A\u8CD2\u8D4B\u8CE6\u8D4C\u8CED\u8D4D\u9F4E\u8D4E\u8D16\u8D4F\u8CDE\u8D50\u8CDC\u8D51\u8D14\u8D52\u8CD9\u8D53\u8CE1\u8D54\u8CE0\u8D55\u8CE7\u8D56\u8CF4\u8D57\u8CF5\u8D58\u8D05\u8D59\u8CFB\u8D5A\u8CFA\u8D5B\u8CFD\u8D5C\u8CFE\u8D5D\u8D17\u8D5E\u8D0A\u8D5F\u8D07\u8D60\u8D08\u8D61\u8D0D\u8D62\u8D0F\u8D63\u8D1B\u8D6A\u8D6C\u8D75\u8D99\u8D76\u8D95\u8D8B\u8DA8\u8DB1\u8DB2\u8DB8\u8E89\u8DC3\u8E8D\u8DC4\u8E4C\u8DD6\u8E60\u8DDE\u8E92\u8DF5\u8E10\u8DF6\u8E82\u8DF7\u8E7A\u8DF8\u8E55\u8DF9\u8E9A\u8DFB\u8E8B\u8E0C\u8E8A\u8E2A\u8E64\u8E2C\u8E93\u8E2F\u8E91\u8E51\u8EA1\u8E52\u8E63\u8E70\u8E95\u8E7F\u8EA5\u8E8F\u8EAA\u8E9C\u8EA6\u8EAF\u8EC0\u8F3C\u8F40\u8F66\u8ECA\u8F67\u8ECB\u8F68\u8ECC\u8F69\u8ED2\u8F6A\u8ED1\u8F6B\u8ED4\u8F6C\u8F49\u8F6D\u8EDB\u8F6E\u8F2A\u8F6F\u8EDF\u8F70\u8F5F\u8F71\u8EF2\u8F72\u8EFB\u8F73\u8F64\u8F74\u8EF8\u8F75\u8EF9\u8F76\u8EFC\u8F77\u8EE4\u8F78\u8EEB\u8F79\u8F62\u8F7A\u8EFA\u8F7B\u8F15\u8F7C\u8EFE\u8F7D\u8F09\u8F7E\u8F0A\u8F7F\u8F4E\u8F80\u8F08\u8F81\u8F07\u8F82\u8F05\u8F83\u8F03\u8F84\u8F12\u8F85\u8F14\u8F86\u8F1B\u8F87\u8F26\u8F88\u8F29\u8F89\u8F1D\u8F8A\u8F25\u8F8B\u8F1E\u8F8C\u8F2C\u8F8D\u8F1F\u8F8E\u8F1C\u8F8F\u8F33\u8F90\u8F3B\u8F91\u8F2F\u8F92\u8F40\u8F93\u8F38\u8F94\u8F61\u8F95\u8F45\u8F96\u8F44\u8F97\u8F3E\u8F98\u8F46\u8F99\u8F4D\u8F9A\u8F54\u8F9E\u8FAD\u8F9F\u95E2\u8FA9\u8FAF\u8FAB\u8FAE\u8FB9\u908A\u8FBD\u907C\u8FBE\u9054\u8FC1\u9077\u8FC7\u904E\u8FC8\u9081\u8FD0\u904B\u8FD8\u9084\u8FD9\u9019\u8FDB\u9032\u8FDC\u9060\u8FDD\u9055\u8FDE\u9023\u8FDF\u9072\u8FE9\u9087\u8FF3\u9015\u8FF9\u8DE1\u9002\u9069\u9009\u9078\u900A\u905C\u9012\u905E\u9026\u9090\u903B\u908F\u9057\u907A\u9065\u9059\u9093\u9127\u909D\u913A\u90AC\u9114\u90AE\u90F5\u90B9\u9112\u90BA\u9134\u90BB\u9130\u90C1\u9B31\u90CF\u90DF\u90D0\u9136\u90D1\u912D\u90D3\u9106\u90E6\u9148\u90E7\u9116\u90F8\u9132\u9142\u9147\u915D\u919E\u9166\u91B1\u9171\u91AC\u9178\u9178\u917D\u91C5\u917E\u91C3\u917F\u91C0\u9196\u919E\u91C7\u63A1\u91CA\u91CB\u91CC\u88CF\u9274\u9451\u92AE\u947E\u933E\u93E8\u9485\u91D2\u9486\u91D3\u9487\u91D4\u9488\u91DD\u9489\u91D8\u948A\u91D7\u948B\u91D9\u948C\u91D5\u948D\u91F7\u948E\u91FA\u948F\u91E7\u9490\u91E4\u9491\u9212\u9492\u91E9\u9493\u91E3\u9494\u9346\u9495\u91F9\u9496\u935A\u9497\u91F5\u9498\u9203\u9499\u9223\u949A\u9208\u949B\u9226\u949C\u9245\u949D\u920D\u949E\u9214\u949F\u937E\u94A0\u9209\u94A1\u92C7\u94A2\u92FC\u94A3\u9211\u94A4\u9210\u94A5\u9470\u94A6\u6B3D\u94A7\u921E\u94A8\u93A2\u94A9\u9264\u94AA\u9227\u94AB\u9201\u94AC\u9225\u94AD\u9204\u94AE\u9215\u94AF\u9200\u94B0\u923A\u94B1\u9322\u94B2\u9266\u94B3\u9257\u94B4\u9237\u94B5\u9262\u94B6\u9233\u94B7\u9255\u94B8\u923D\u94B9\u9238\u94BA\u925E\u94BB\u947D\u94BC\u926C\u94BD\u926D\u94BE\u9240\u94BF\u923F\u94C0\u923E\u94C1\u9435\u94C2\u9251\u94C3\u9234\u94C4\u9460\u94C5\u925B\u94C6\u925A\u94C7\u924B\u94C8\u9230\u94C9\u9249\u94CA\u9248\u94CB\u924D\u94CC\u922E\u94CD\u9239\u94CE\u9438\u94CF\u9276\u94D0\u92AC\u94D1\u92A0\u94D2\u927A\u94D3\u92E9\u94D4\u930F\u94D5\u92AA\u94D6\u92EE\u94D7\u92CF\u94D8\u92E3\u94D9\u9403\u94DA\u928D\u94DB\u943A\u94DC\u9285\u94DD\u92C1\u94DE\u92B1\u94DF\u92A6\u94E0\u93A7\u94E1\u9358\u94E2\u9296\u94E3\u9291\u94E4\u92CC\u94E5\u92A9\u94E6\u929B\u94E7\u93F5\u94E8\u9293\u94E9\u93A9\u94EA\u927F\u94EB\u929A\u94EC\u927B\u94ED\u9298\u94EE\u931A\u94EF\u92AB\u94F0\u9278\u94F1\u92A5\u94F2\u93DF\u94F3\u9283\u94F4\u940B\u94F5\u92A8\u94F6\u9280\u94F7\u92A3\u94F8\u9444\u94F9\u9412\u94FA\u92EA\u94FB\u92D9\u94FC\u9338\u94FD\u92F1\u94FE\u93C8\u94FF\u93D7\u9500\u92B7\u9501\u9396\u9502\u92F0\u9503\u92E5\u9504\u92E4\u9505\u934B\u9506\u92EF\u9507\u92E8\u9508\u93FD\u9509\u92BC\u950A\u92DD\u950B\u92D2\u950C\u92C5\u950D\u92F6\u950E\u9426\u950F\u9427\u9510\u92B3\u9511\u92BB\u9512\u92C3\u9513\u92DF\u9514\u92E6\u9515\u9312\u9516\u9306\u9517\u937A\u9518\u9369\u9519\u932F\u951A\u9328\u951B\u931B\u951C\u9321\u951D\u9340\u951E\u9301\u951F\u9315\u9520\u9329\u9521\u932B\u9522\u932E\u9523\u947C\u9524\u9318\u9525\u9310\u9526\u9326\u9527\u9455\u9528\u9341\u9529\u9308\u952A\u9343\u952B\u9307\u952C\u931F\u952D\u9320\u952E\u9375\u952F\u92F8\u9530\u9333\u9531\u9319\u9532\u9365\u9533\u9348\u9534\u9347\u9535\u93D8\u9536\u9376\u9537\u9354\u9538\u9364\u9539\u936C\u953A\u937E\u953B\u935B\u953C\u93AA\u953D\u9360\u953E\u9370\u953F\u9384\u9540\u934D\u9541\u9382\u9542\u93E4\u9543\u93A1\u9544\u9428\u9545\u9387\u9546\u93CC\u9547\u93AE\u9548\u939B\u9549\u9398\u954A\u9477\u954B\u9482\u954C\u942B\u954D\u93B3\u954E\u93BF\u954F\u93A6\u9550\u93AC\u9551\u938A\u9552\u93B0\u9553\u93B5\u9554\u944C\u9555\u9394\u9556\u93E2\u9557\u93DC\u9558\u93DD\u9559\u93CD\u955A\u93F0\u955B\u93DE\u955C\u93E1\u955D\u93D1\u955E\u93C3\u955F\u93C7\u9560\u93D0\u9561\u9414\u9562\u9481\u9563\u9410\u9564\u93F7\u9565\u9465\u9566\u9413\u9567\u946D\u9568\u9420\u9569\u9479\u956A\u93F9\u956B\u9419\u956C\u944A\u956D\u9433\u956E\u9436\u956F\u9432\u9570\u942E\u9571\u943F\u9572\u9454\u9573\u9463\u9574\u945E\u9575\u9471\u9576\u9472\u957F\u9577\u95E8\u9580\u95E9\u9582\u95EA\u9583\u95EB\u9586\u95EC\u9588\u95ED\u9589\u95EE\u554F\u95EF\u95D6\u95F0\u958F\u95F1\u95C8\u95F2\u9592\u95F3\u958E\u95F4\u9593\u95F5\u9594\u95F6\u958C\u95F7\u60B6\u95F8\u9598\u95F9\u9B27\u95FA\u95A8\u95FB\u805E\u95FC\u95E5\u95FD\u95A9\u95FE\u95AD\u95FF\u95D3\u9600\u95A5\u9601\u95A3\u9602\u95A1\u9603\u95AB\u9604\u9B2E\u9605\u95B1\u9606\u95AC\u9607\u95CD\u9608\u95BE\u9609\u95B9\u960A\u95B6\u960B\u9B29\u960C\u95BF\u960D\u95BD\u960E\u95BB\u960F\u95BC\u9610\u95E1\u9611\u95CC\u9612\u95C3\u9613\u95E0\u9614\u95CA\u9615\u95CB\u9616\u95D4\u9617\u95D0\u9618\u95D2\u9619\u95D5\u961A\u95DE\u961B\u95E4\u961F\u968A\u9633\u967D\u9634\u9670\u9635\u9663\u9636\u968E\u9645\u969B\u9646\u9678\u9647\u96B4\u9648\u9673\u9649\u9658\u9655\u965D\u9666\u96AF\u9667\u9689\u9668\u9695\u9669\u96AA\u968F\u96A8\u9690\u96B1\u96B6\u96B8\u96BD\u96CB\u96BE\u96E3\u96C7\u50F1\u96CF\u96DB\u96D5\u96D5\u96E0\u8B8E\u96F3\u9742\u96FE\u9727\u9701\u973D\u9709\u9EF4\u9721\u9722\u972D\u9744\u9753\u975A\u9754\u975D\u9759\u975C\u9762\u9762\u9765\u9768\u9791\u97C3\u9792\u97BD\u97AF\u97C9\u97B2\u97DD\u97E6\u97CB\u97E7\u97CC\u97E8\u97CD\u97E9\u97D3\u97EA\u97D9\u97EB\u97DE\u97EC\u97DC\u97F5\u97FB\u9875\u9801\u9876\u9802\u9877\u9803\u9878\u9807\u9879\u9805\u987A\u9806\u987B\u9808\u987C\u980A\u987D\u9811\u987E\u9867\u987F\u9813\u9880\u980E\u9881\u9812\u9882\u980C\u9883\u980F\u9884\u9810\u9885\u9871\u9886\u9818\u9887\u9817\u9888\u9838\u9889\u9821\u988A\u9830\u988B\u9832\u988C\u981C\u988D\u6F41\u988E\u71B2\u988F\u9826\u9890\u9824\u9891\u983B\u9892\u982E\u9893\u9839\u9894\u9837\u9895\u9834\u9896\u7A4E\u9897\u9846\u9898\u984C\u9899\u9852\u989A\u984E\u989B\u9853\u989C\u984F\u989D\u984D\u989E\u9873\u989F\u9862\u98A0\u985B\u98A1\u9859\u98A2\u9865\u98A3\u7E87\u98A4\u986B\u98A5\u986C\u98A6\u9870\u98A7\u9874\u98CE\u98A8\u98CF\u98BA\u98D0\u98AD\u98D1\u98AE\u98D2\u98AF\u98D3\u98B6\u98D4\u98B8\u98D5\u98BC\u98D6\u98BB\u98D7\u98C0\u98D8\u98C4\u98D9\u98C6\u98DA\u98C8\u98DE\u98DB\u98E8\u9957\u990D\u995C\u9963\u98E0\u9964\u98E3\u9965\u98E2\u9966\u98E5\u9967\u9933\u9968\u98E9\u9969\u993C\u996A\u98EA\u996B\u98EB\u996C\u98ED\u996D\u98EF\u996E\u98F2\u996F\u991E\u9970\u98FE\u9971\u98FD\u9972\u98FC\u9973\u98FF\u9974\u98F4\u9975\u990C\u9976\u9952\u9977\u9909\u9978\u9904\u9979\u990E\u997A\u9903\u997B\u990F\u997C\u9905\u997D\u9911\u997E\u9916\u997F\u9913\u9980\u9918\u9981\u9912\u9982\u9915\u9983\u991C\u9984\u991B\u9985\u9921\u9986\u9928\u9987\u9937\u9988\u994B\u9989\u9936\u998A\u993F\u998B\u995E\u998C\u9941\u998D\u9943\u998E\u993A\u998F\u993E\u9990\u9948\u9991\u9949\u9992\u9945\u9993\u994A\u9994\u994C\u9995\u9962\u9A6C\u99AC\u9A6D\u99AD\u9A6E\u99B1\u9A6F\u99B4\u9A70\u99B3\u9A71\u9A45\u9A72\u99B9\u9A73\u99C1\u9A74\u9A62\u9A75\u99D4\u9A76\u99DB\u9A77\u99DF\u9A78\u99D9\u9A79\u99D2\u9A7A\u9A36\u9A7B\u99D0\u9A7C\u99DD\u9A7D\u99D1\u9A7E\u99D5\u9A7F\u9A5B\u9A80\u99D8\u9A81\u9A4D\u9A82\u7F75\u9A83\u99F0\u9A84\u9A55\u9A85\u9A4A\u9A86\u99F1\u9A87\u99ED\u9A88\u99E2\u9A89\u9A6B\u9A8A\u9A6A\u9A8B\u9A01\u9A8C\u9A57\u9A8D\u9A02\u9A8E\u99F8\u9A8F\u99FF\u9A90\u9A0F\u9A91\u9A0E\u9A92\u9A0D\u9A93\u9A05\u9A94\u9A0C\u9A95\u9A4C\u9A96\u9A42\u9A97\u9A19\u9A98\u9A2D\u9A99\u9A24\u9A9A\u9A37\u9A9B\u9A16\u9A9C\u9A41\u9A9D\u9A2E\u9A9E\u9A2B\u9A9F\u9A38\u9AA0\u9A43\u9AA1\u9A3E\u9AA2\u9A44\u9AA3\u9A4F\u9AA4\u9A5F\u9AA5\u9A65\u9AA6\u9A66\u9AA7\u9A64\u9AC5\u9ACF\u9ACB\u9AD6\u9ACC\u9AD5\u9B13\u9B22\u9B36\u9B39\u9B47\u9B58\u9B49\u9B4E\u9C7C\u9B5A\u9C7D\u9B5B\u9C7E\u9B62\u9C7F\u9B77\u9C80\u9B68\u9C81\u9B6F\u9C82\u9B74\u9C83\u4C3E\u9C84\u9B7A\u9C85\u9B81\u9C86\u9B83\u9C87\u9B8E\u9C88\u9C78\u9C89\u9B8B\u9C8A\u9B93\u9C8B\u9B92\u9C8C\u9B8A\u9C8D\u9B91\u9C8E\u9C5F\u9C8F\u9B8D\u9C90\u9B90\u9C91\u9BAD\u9C92\u9B9A\u9C93\u9BB3\u9C94\u9BAA\u9C95\u9B9E\u9C96\u9BA6\u9C97\u9C02\u9C98\u9B9C\u9C99\u9C60\u9C9A\u9C6D\u9C9B\u9BAB\u9C9C\u9BAE\u9C9D\u9BBA\u9C9E\u9BD7\u9C9F\u9C58\u9CA0\u9BC1\u9CA1\u9C7A\u9CA2\u9C31\u9CA3\u9C39\u9CA4\u9BC9\u9CA5\u9C23\u9CA6\u9C37\u9CA7\u9BC0\u9CA8\u9BCA\u9CA9\u9BC7\u9CAA\u9BB6\u9CAB\u9BFD\u9CAC\u9BD2\u9CAD\u9BD6\u9CAE\u9BEA\u9CAF\u9BD5\u9CB0\u9BEB\u9CB1\u9BE1\u9CB2\u9BE4\u9CB3\u9BE7\u9CB4\u9BDD\u9CB5\u9BE2\u9CB6\u9BF0\u9CB7\u9BDB\u9CB8\u9BE8\u9CB9\u9C3A\u9CBA\u9BF4\u9CBB\u9BD4\u9CBC\u9C5D\u9CBD\u9C08\u9CBE\u9C0F\u9CBF\u9C68\u9CC0\u9BF7\u9CC1\u9C2E\u9CC2\u9C03\u9CC3\u9C13\u9CC4\u9C77\u9CC5\u9C0D\u9CC6\u9C12\u9CC7\u9C09\u9CC8\u9C01\u9CC9\u9C42\u9CCA\u9BFF\u9CCB\u9C20\u9CCC\u9C32\u9CCD\u9C2D\u9CCE\u9C28\u9CCF\u9C25\u9CD0\u9C29\u9CD1\u9C1F\u9CD2\u9C1C\u9CD3\u9C33\u9CD4\u9C3E\u9CD5\u9C48\u9CD6\u9C49\u9CD7\u9C3B\u9CD8\u9C35\u9CD9\u9C45\u9CDA\u4C81\u9CDB\u9C3C\u9CDC\u9C56\u9CDD\u9C54\u9CDE\u9C57\u9CDF\u9C52\u9CE0\u9C6F\u9CE1\u9C64\u9CE2\u9C67\u9CE3\u9C63\u9CE4\u4C98\u9E1F\u9CE5\u9E20\u9CE9\u9E21\u96DE\u9E22\u9CF6\u9E23\u9CF4\u9E24\u9CF2\u9E25\u9DD7\u9E26\u9D09\u9E27\u9DAC\u9E28\u9D07\u9E29\u9D06\u9E2A\u9D23\u9E2B\u9D87\u9E2C\u9E15\u9E2D\u9D28\u9E2E\u9D1E\u9E2F\u9D26\u9E30\u9D12\u9E31\u9D1F\u9E32\u9D1D\u9E33\u9D1B\u9E34\u9DFD\u9E35\u9D15\u9E36\u9DE5\u9E37\u9DD9\u9E38\u9D2F\u9E39\u9D30\u9E3A\u9D42\u9E3B\u9D34\u9E3C\u9D43\u9E3D\u9D3F\u9E3E\u9E1E\u9E3F\u9D3B\u9E40\u9D50\u9E41\u9D53\u9E42\u9E1D\u9E43\u9D51\u9E44\u9D60\u9E45\u9D5D\u9E46\u9D52\u9E47\u9DF3\u9E48\u9D5C\u9E49\u9D61\u9E4A\u9D72\u9E4B\u9D93\u9E4C\u9D6A\u9E4D\u9D7E\u9E4E\u9D6F\u9E4F\u9D6C\u9E50\u9D6E\u9E51\u9D89\u9E52\u9D8A\u9E53\u9D77\u9E54\u9DEB\u9E55\u9D98\u9E56\u9DA1\u9E57\u9D9A\u9E58\u9DBB\u9E59\u9D96\u9E5A\u9DC0\u9E5B\u9DA5\u9E5C\u9DA9\u9E5D\u9DCA\u9E5E\u9DC2\u9E5F\u9DB2\u9E60\u9DB9\u9E61\u9DBA\u9E62\u9DC1\u9E63\u9DBC\u9E64\u9DB4\u9E65\u9DD6\u9E66\u9E1A\u9E67\u9DD3\u9E68\u9DDA\u9E69\u9DEF\u9E6A\u9DE6\u9E6B\u9DF2\u9E6C\u9DF8\u9E6D\u9DFA\u9E6E\u4D09\u9E6F\u9E07\u9E70\u9DF9\u9E71\u9E0C\u9E72\u9E0F\u9E73\u9E1B\u9E74\u9E18\u9E7E\u9E7A\u9EA6\u9EA5\u9EB8\u9EA9\u9EB9\u9EB4\u9EBA\u9EAA\u9EBD\u9EBC\u9EC4\u9EC3\u9EC9\u9ECC\u9EE1\u9EF6\u9EE9\u9EF7\u9EEA\u9EF2\u9EFE\u9EFD\u9F0B\u9EFF\u9F0C\u9F02\u9F0D\u9F09\u9F39\u9F34\u9F50\u9F4A\u9F51\u9F4F\u9F7F\u9F52\u9F80\u9F54\u9F81\u9F55\u9F82\u9F57\u9F83\u9F5F\u9F84\u9F61\u9F85\u9F59\u9F86\u9F60\u9F87\u9F5C\u9F88\u9F66\u9F89\u9F6C\u9F8A\u9F6A\u9F8B\u9F72\u9F8C\u9F77\u9F99\u9F8D\u9F9A\u9F94\u9F9B\u9F95\u9F9F\u9F9C\u9FCE\u40EE\u9FCF\u4951\u9FD2\u9FD3\u9FD4\u93B6";

  // src/chinese/to-traditional.mjs
  var CHAR_MAP = /* @__PURE__ */ new Map();
  for (let index = 0; index < S2T_PAIRS.length; index += 2) {
    CHAR_MAP.set(S2T_PAIRS[index], S2T_PAIRS[index + 1]);
  }
  var TW_VARIANTS = /* @__PURE__ */ new Map([
    ["\u88CF", "\u88E1"],
    ["\u9EAA", "\u9EB5"]
  ]);
  var PHRASES = [
    ["\u5492\u672F\u56DE\u6218", "\u5492\u8853\u8FF4\u6230"],
    ["\u94A2\u4E4B\u70BC\u91D1\u672F\u5E08", "\u92FC\u4E4B\u934A\u91D1\u8853\u5E2B"],
    ["\u65B9\u4FBF\u9762", "\u65B9\u4FBF\u9EB5"],
    ["\u725B\u8089\u9762", "\u725B\u8089\u9EB5"],
    ["\u5E72\u7269\u59B9", "\u4E7E\u7269\u59B9"],
    ["\u5206\u949F", "\u5206\u9418"],
    ["\u9762\u6761", "\u9EB5\u689D"],
    ["\u5934\u53D1", "\u982D\u9AEE"],
    ["\u8F7B\u677E", "\u8F15\u9B06"],
    ["\u5173\u7CFB", "\u95DC\u4FC2"],
    ["\u5236\u4F5C", "\u88FD\u4F5C"],
    ["\u70BC\u91D1", "\u934A\u91D1"],
    ["\u7687\u540E", "\u7687\u540E"],
    ["\u540E\u5BAB", "\u5F8C\u5BAE"],
    ["\u540E\u9762", "\u5F8C\u9762"],
    ["\u4E4B\u540E", "\u4E4B\u5F8C"],
    ["\u7136\u540E", "\u7136\u5F8C"],
    ["\u91CC\u9762", "\u88E1\u9762"],
    ["\u54EA\u91CC", "\u54EA\u88E1"],
    ["\u8FD9\u91CC", "\u9019\u88E1"],
    ["\u90A3\u91CC", "\u90A3\u88E1"],
    ["\u62C9\u9762", "\u62C9\u9EB5"],
    ["\u56DE\u6218", "\u8FF4\u6230"],
    ["\u5E72\u7269", "\u4E7E\u7269"],
    ["\u53EA\u72FC", "\u96BB\u72FC"],
    ["\u4E00\u53EA", "\u4E00\u96BB"],
    ["\u4E00\u5468", "\u4E00\u9031"]
  ].sort((a, b) => b[0].length - a[0].length);
  function convertChar(char) {
    const traditional = CHAR_MAP.get(char) || char;
    return TW_VARIANTS.get(traditional) || traditional;
  }
  function toTraditional(text) {
    const input = String(text != null ? text : "");
    let index = 0;
    let output = "";
    while (index < input.length) {
      let phrase = null;
      for (const [from, to] of PHRASES) {
        if (input.startsWith(from, index)) {
          phrase = [from, to];
          break;
        }
      }
      if (phrase) {
        output += phrase[1];
        index += phrase[0].length;
        continue;
      }
      output += convertChar(input[index]);
      index += 1;
    }
    return output;
  }

  // src/bahamut/map.mjs
  var YEAR_PATTERN = /([12][890][0-9][0-9])/;
  var EPISODE_COUNT_PATTERN = /共\s*(\d+)\s*集/;
  var HEX_COLOR_PATTERN = /^[0-9a-fA-F]{6}$/;
  function parseSeriesYear(info) {
    if (info == null || info === "") {
      return void 0;
    }
    const match = String(info).match(YEAR_PATTERN);
    return match ? Number(match[1]) : void 0;
  }
  function parseSeriesEpisodeCount(info) {
    if (info == null || info === "") {
      return void 0;
    }
    const match = String(info).match(EPISODE_COUNT_PATTERN);
    return match ? Number(match[1]) : void 0;
  }
  function mapSearchPayload(payload) {
    const rows = payload == null ? void 0 : payload.anime;
    if (!Array.isArray(rows)) {
      return [];
    }
    const results = [];
    for (const row of rows) {
      if (!row || row.video_sn !== 0 && !row.video_sn || !row.title) {
        continue;
      }
      const videoSn = String(row.video_sn);
      results.push({
        providerIds: { videoSn },
        indexedId: videoSn,
        title: String(row.title),
        type: "\u52A8\u6F2B",
        year: parseSeriesYear(row.info),
        imageUrl: row.cover || void 0,
        episodeCount: parseSeriesEpisodeCount(row.info)
      });
    }
    return results;
  }
  function mapEpisodesPayload(payload) {
    var _a, _b;
    const episodes = (_b = (_a = payload == null ? void 0 : payload.data) == null ? void 0 : _a.anime) == null ? void 0 : _b.episodes;
    if (!episodes || typeof episodes !== "object") {
      return [];
    }
    const groups = Array.isArray(episodes) ? episodes : Object.values(episodes);
    const results = [];
    for (const group of groups) {
      const list = Array.isArray(group) ? group : [group];
      for (const item of list) {
        if (!item || item.videoSn !== 0 && !item.videoSn) {
          continue;
        }
        const videoSn = String(item.videoSn);
        const hasEpisode = item.episode !== void 0 && item.episode !== null && item.episode !== "";
        results.push({
          providerIds: { videoSn },
          indexedId: videoSn,
          title: `\u7B2C${hasEpisode ? String(item.episode) : ""}\u96C6`,
          episodeNumber: hasEpisode ? Number(item.episode) : void 0
        });
      }
    }
    return results;
  }
  function colorToInt(color) {
    const hex = String(color || "#FFFFFF").replace(/^#/, "");
    if (!HEX_COLOR_PATTERN.test(hex)) {
      return 16777215;
    }
    return Number.parseInt(hex, 16);
  }
  function positionToMode(position) {
    const value = Number(position);
    if (value === 1) {
      return 5;
    }
    if (value === 2) {
      return 4;
    }
    return 1;
  }
  function formatDanmakuTime(time) {
    const value = Number(time);
    if (!Number.isFinite(value)) {
      return null;
    }
    const seconds = value / 10;
    return String(Object.is(seconds, -0) ? 0 : seconds);
  }
  function mapDanmakuRow(row) {
    if (!row || row.text == null || row.text === "") {
      return null;
    }
    const time = formatDanmakuTime(row.time);
    if (time == null) {
      return null;
    }
    const mode = positionToMode(row.position);
    const color = colorToInt(row.color);
    const userid = row.userid ? String(row.userid) : "";
    const comment = {
      p: `${time},${mode},${color},${userid}`,
      m: String(row.text)
    };
    if (row.sn != null && row.sn !== "") {
      comment.sn = String(row.sn);
    }
    return comment;
  }
  function mapDanmakuPayload(payload) {
    var _a;
    const rows = (_a = payload == null ? void 0 : payload.data) == null ? void 0 : _a.danmu;
    if (!Array.isArray(rows)) {
      return [];
    }
    const comments = [];
    for (const row of rows) {
      const comment = mapDanmakuRow(row);
      if (comment) {
        comments.push(comment);
      }
    }
    return comments;
  }

  // src/feature/session.mjs
  async function fetchBahamutJson(monkey, url) {
    const response = await monkey({
      method: "GET",
      url,
      responseType: "json",
      headers: {
        Accept: "application/json",
        "User-Agent": BAHAMUT_APP_USER_AGENT
      }
    });
    if (typeof response === "string") {
      return JSON.parse(response);
    }
    return response;
  }
  function bahamutSearchQueries(keyword) {
    const query = String(keyword || "").trim();
    if (!query) {
      return [];
    }
    const traditional = toTraditional(query);
    if (!traditional || traditional === query) {
      return [query];
    }
    return [traditional, query];
  }
  async function searchBahamut(monkey, keyword) {
    const queries = bahamutSearchQueries(keyword);
    let results = [];
    for (let index = 0; index < queries.length; index += 1) {
      const payload = await fetchBahamutJson(monkey, bahamutSearchUrl(queries[index]));
      results = mapSearchPayload(payload);
      if (results.length || index === queries.length - 1) {
        return results;
      }
    }
    return results;
  }
  async function loadBahamutEpisodes(monkey, videoSn) {
    const payload = await fetchBahamutJson(monkey, bahamutVideoUrl(videoSn));
    return mapEpisodesPayload(payload);
  }
  async function loadBahamutComments(monkey, videoSn) {
    const payload = await fetchBahamutJson(monkey, bahamutDanmuUrl(videoSn));
    return mapDanmakuPayload(payload);
  }
  async function mergeComments(page, comments, options) {
    const items = toNativeItems(comments, options);
    const result = await injectBahamutDanmaku(page, items);
    return { ...result, items };
  }

  // src/feature/panel.mjs
  var STYLE_ID = "be-bahamut-danmaku-style";
  var CSS = `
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
`;
  function button(document2, label, action, type = "light") {
    const element = document2.createElement("button");
    element.type = "button";
    element.className = `be-button ${type}`;
    element.dataset.action = action;
    element.textContent = label;
    return element;
  }
  function field(document2, input) {
    const wrap = document2.createElement("div");
    wrap.className = "be-textbox";
    wrap.append(input);
    return wrap;
  }
  function toolbarIcon(document2) {
    const svg = document2.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document2.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("fill", "currentColor");
    path.setAttribute("d", "M4 4.5h16a1 1 0 0 1 1 1v9.2a1 1 0 0 1-1 1H8.2L4.6 19.2A.8.8 0 0 1 3.3 18.5V5.5a1 1 0 0 1 1-1z");
    svg.append(path);
    return svg;
  }
  function mountPanel(document2, handlers) {
    const previousStyle = document2.getElementById(STYLE_ID);
    previousStyle == null ? void 0 : previousStyle.remove();
    const style = document2.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document2.head.append(style);
    const toggle = document2.createElement("button");
    toggle.id = "be-bahamut-danmaku-button";
    toggle.type = "button";
    toggle.className = "be-bahamut-toolbar-item video-toolbar-left-item";
    toggle.title = "\u5408\u5E76\u5DF4\u54C8\u59C6\u7279\u5F39\u5E55";
    const toggleText = document2.createElement("span");
    toggleText.className = "be-bahamut-toolbar-text";
    toggleText.textContent = "\u5DF4\u54C8\u5F39\u5E55";
    toggle.append(toolbarIcon(document2), toggleText);
    const panel = document2.createElement("section");
    panel.id = "be-bahamut-danmaku-panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "\u5DF4\u54C8\u59C6\u7279\u5F39\u5E55");
    const header = document2.createElement("header");
    const title = document2.createElement("h2");
    title.textContent = "\u5DF4\u54C8\u59C6\u7279 / Niconico \u5F39\u5E55";
    header.append(title, button(document2, "\u5173\u95ED", "close", "transparent"));
    const keyLine = document2.createElement("p");
    keyLine.className = "be-bahamut-key";
    const queryLabel = document2.createElement("label");
    queryLabel.textContent = "\u6765\u6E90";
    const query = document2.createElement("input");
    query.type = "text";
    query.dataset.field = "query";
    query.placeholder = "\u5DF4\u54C8\u6807\u9898 / sn \u6216 Niconico \u94FE\u63A5 / ID";
    queryLabel.append(field(document2, query));
    const searchRow = document2.createElement("div");
    searchRow.className = "be-bahamut-row";
    searchRow.append(button(document2, "\u586B\u5165\u5F53\u524D\u6807\u9898", "fill-title"), button(document2, "\u641C\u7D22 / \u89E3\u6790", "search"));
    const series = document2.createElement("div");
    series.className = "be-bahamut-list";
    series.dataset.slot = "series";
    const episodes = document2.createElement("div");
    episodes.className = "be-bahamut-list";
    episodes.dataset.slot = "episodes";
    const offsetLabel = document2.createElement("label");
    offsetLabel.textContent = "\u65F6\u95F4\u504F\u79FB\uFF08\u79D2\uFF0C\u6B63\u6570\u5EF6\u540E\uFF09";
    const offset = document2.createElement("input");
    offset.type = "number";
    offset.step = "0.1";
    offset.value = "0";
    offset.dataset.field = "offset";
    offsetLabel.append(field(document2, offset));
    const rememberLabel = document2.createElement("label");
    rememberLabel.className = "be-bahamut-row be-bahamut-check";
    const remember = document2.createElement("input");
    remember.type = "checkbox";
    remember.dataset.field = "remember";
    remember.checked = true;
    remember.addEventListener("change", () => {
      var _a;
      return (_a = handlers.remember) == null ? void 0 : _a.call(handlers);
    });
    rememberLabel.append(remember, document2.createTextNode("\u8BB0\u4F4F\u5E76\u5728\u4E0B\u6B21\u81EA\u52A8\u5408\u5E76"));
    const translation = document2.createElement("label");
    translation.style.display = "none";
    translation.textContent = "\u624B\u52A8\u5408\u5E76\u65F6\u5C06\u5F39\u5E55\u6B63\u6587\u53D1\u9001\u7ED9\u6240\u9009\u6A21\u578B\u8BD1\u6210\u7B80\u4F53\u4E2D\u6587\uFF08\u53EF\u80FD\u6536\u8D39\uFF09";
    const model = document2.createElement("select");
    model.style.maxWidth = "100%";
    translation.append(model);
    const actionRow = document2.createElement("div");
    actionRow.className = "be-bahamut-row";
    actionRow.append(
      button(document2, "\u6309\u5F53\u524D\u8BDD\u6570\u9009\u62E9", "match-episode"),
      button(document2, "\u5408\u5E76\u5230\u5F53\u524D\u89C6\u9891", "merge", "primary"),
      button(document2, "\u6E05\u9664\u5BFC\u5165\u5F39\u5E55", "clear")
    );
    const status = document2.createElement("p");
    status.className = "be-bahamut-status";
    panel.append(header, keyLine, queryLabel, searchRow, series, episodes, offsetLabel, rememberLabel, translation, actionRow, status);
    document2.body.append(toggle, panel);
    const onClick = (event) => {
      var _a, _b, _c;
      const target = (_b = (_a = event.target) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, "[data-action]");
      if (!target || !panel.contains(target) && target !== toggle) {
        return;
      }
      const action = target.dataset.action;
      if (action === "close") {
        panel.hidden = true;
        return;
      }
      (_c = handlers[action]) == null ? void 0 : _c.call(handlers, target);
    };
    const onToggle = () => {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) {
        query.focus();
      }
    };
    const onKeydown = (event) => {
      var _a;
      if (event.key === "Escape" && !panel.hidden) {
        panel.hidden = true;
      }
      if (event.key === "Enter" && event.target === query && !event.isComposing) {
        event.preventDefault();
        (_a = handlers.search) == null ? void 0 : _a.call(handlers);
      }
    };
    toggle.addEventListener("click", onToggle);
    panel.addEventListener("click", onClick);
    document2.addEventListener("keydown", onKeydown);
    function fillList(container, items, render) {
      container.replaceChildren();
      for (const item of items) {
        container.append(render(item));
      }
    }
    return {
      toggle,
      showNico(enabled) {
        translation.hidden = !enabled;
        translation.style.display = enabled ? "block" : "none";
        model.replaceChildren();
        if (!enabled) return;
        const providers = handlers.providers();
        const original = document2.createElement("option");
        original.value = "";
        original.textContent = providers.length ? "\u4FDD\u7559\u65E5\u6587\u539F\u6587" : "\u4EC5\u539F\u6587\uFF08\u8BF7\u66F4\u65B0\u811A\u672C\u5E76\u914D\u7F6E AI \u6A21\u578B\uFF09";
        model.append(original);
        for (const provider of providers) {
          const option = document2.createElement("option");
          option.value = provider.id;
          option.textContent = provider.displayName;
          model.append(option);
        }
      },
      model: () => model.value,
      setStatus(text) {
        status.textContent = text || "";
      },
      setKey(text) {
        keyLine.textContent = text || "";
      },
      setQuery(text) {
        query.value = text || "";
      },
      query() {
        return query.value;
      },
      setOffset(value) {
        offset.value = String(value != null ? value : 0);
      },
      offset() {
        const value = Number(offset.value);
        return Number.isFinite(value) ? value : 0;
      },
      setRemember(checked) {
        remember.checked = !!checked;
      },
      remember() {
        return remember.checked;
      },
      setSeries(items) {
        fillList(series, items, (item) => {
          const element = document2.createElement("button");
          element.type = "button";
          element.className = "be-button light";
          element.dataset.action = "pick-series";
          element.dataset.sn = item.indexedId;
          element.textContent = [item.title, item.year, item.episodeCount ? `\u5171${item.episodeCount}\u96C6` : ""].filter(Boolean).join(" \xB7 ");
          return element;
        });
      },
      setEpisodes(items, selectedSn) {
        var _a;
        const counts = /* @__PURE__ */ new Map();
        for (const item of items) {
          const key = (_a = item.episodeNumber) != null ? _a : item.title;
          counts.set(key, (counts.get(key) || 0) + 1);
        }
        fillList(episodes, items, (item) => {
          var _a2;
          const element = document2.createElement("button");
          element.type = "button";
          element.className = "be-button light";
          element.dataset.action = "pick-episode";
          element.dataset.sn = item.indexedId;
          const duplicated = (counts.get((_a2 = item.episodeNumber) != null ? _a2 : item.title) || 0) > 1;
          element.textContent = `${item.title} \xB7 sn ${item.indexedId}${duplicated ? "\uFF08\u540C\u96C6\u6570\u591A\u7248\u672C\uFF09" : ""}`;
          element.setAttribute("aria-pressed", item.indexedId === selectedSn ? "true" : "false");
          return element;
        });
      },
      markEpisode(selectedSn) {
        for (const element of episodes.querySelectorAll("button")) {
          element.setAttribute("aria-pressed", element.dataset.sn === selectedSn ? "true" : "false");
        }
      },
      open() {
        panel.hidden = false;
      },
      destroy() {
        toggle.removeEventListener("click", onToggle);
        panel.removeEventListener("click", onClick);
        document2.removeEventListener("keydown", onKeydown);
        toggle.remove();
        panel.remove();
        style.remove();
      }
    };
  }
  var FAVORITE_SELECTOR = [
    ".video-toolbar-left-item.video-fav",
    ".video-toolbar .ops .collect",
    ".video-toolbar-v1 .toolbar-left .collect",
    ".toolbar .toolbar-left .collect",
    ".toolbar .toolbar-left .favorite"
  ].join(", ");
  var TOOLBAR_ROW_SELECTOR = [
    ".video-toolbar-left",
    ".video-toolbar .ops",
    ".video-toolbar-v1 .toolbar-left",
    ".toolbar .toolbar-left"
  ].join(", ");
  var RIGHT_TOOLBAR_SELECTOR = [
    ".video-toolbar-right",
    ".video-toolbar-v1 .toolbar-right",
    ".toolbar .toolbar-right"
  ].join(", ");
  var PLAYER_SELECTOR = "#bilibili-player, .bpx-player-container, #playerWrap";
  function intersects(a, b) {
    if (!a || !b || typeof a.getBoundingClientRect !== "function") {
      return false;
    }
    const left = a.getBoundingClientRect();
    const right = b.getBoundingClientRect();
    if (left.width === 0 || left.height === 0 || right.width === 0 || right.height === 0) {
      return false;
    }
    return left.left < right.right && left.right > right.left && left.top < right.bottom && left.bottom > right.top;
  }
  function placeToggle(document2, toggle) {
    var _a;
    const favorite = document2.querySelector(FAVORITE_SELECTOR);
    const row = ((_a = favorite == null ? void 0 : favorite.closest) == null ? void 0 : _a.call(favorite, TOOLBAR_ROW_SELECTOR)) || document2.querySelector(TOOLBAR_ROW_SELECTOR);
    if (!row) {
      toggle.classList.add("be-bahamut-floating");
      toggle.classList.remove("be-bahamut-toolbar-item", "video-toolbar-left-item");
      const player = document2.querySelector(PLAYER_SELECTOR);
      const host2 = player || document2.body;
      if (toggle.parentElement !== host2) {
        host2.append(toggle);
      }
      return false;
    }
    const right = document2.querySelector(RIGHT_TOOLBAR_SELECTOR);
    toggle.classList.remove("be-bahamut-floating");
    toggle.classList.add("be-bahamut-toolbar-item", "video-toolbar-left-item");
    const parkedOnRight = right && right !== row && toggle.parentElement === right;
    const host = parkedOnRight ? right : row;
    if (host.lastElementChild !== toggle) {
      host.append(toggle);
    }
    if (!parkedOnRight && favorite && intersects(toggle, favorite) && right && right !== row) {
      right.append(toggle);
    }
    return true;
  }

  // src/feature/start.mjs
  var PLAYER_EVENTS = ["danmaku-loaded", "dm-loaded", "segment"];
  function errorText(error) {
    if (!error) {
      return "\u8BF7\u6C42\u5931\u8D25";
    }
    if (typeof error === "string") {
      return error;
    }
    if (error && typeof error.message === "string" && error.message) {
      return error.message;
    }
    try {
      return JSON.stringify(error);
    } catch (e) {
      return String(error);
    }
  }
  function readOptions(settings) {
    const options = (settings == null ? void 0 : settings.options) || {};
    return {
      autoLoad: options.autoLoad !== false,
      prefixList: options.prefixList !== false,
      listPrefix: options.listPrefix || DEFAULT_LIST_PREFIX,
      timeOffset: Number.isFinite(Number(options.timeOffset)) ? Number(options.timeOffset) : 0,
      fontSize: Number(options.fontSize) || DEFAULT_FONT_SIZE,
      bindings: readBindings(
        typeof options.bindings === "string" ? options.bindings : JSON.stringify(options.bindings || {})
      )
    };
  }
  function saveBindings(settings, bindings) {
    if (settings == null ? void 0 : settings.options) {
      settings.options.bindings = writeBindings(bindings);
    }
  }
  async function waitForDatabase(getPage, timeoutMs, cancelled) {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      if (cancelled()) {
        return null;
      }
      const database = getDatabase(getPage());
      if (database && typeof database.addList === "function") {
        return database;
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    return null;
  }
  function readClock(document2, page) {
    var _a, _b;
    const media = (_a = document2.querySelector) == null ? void 0 : _a.call(document2, "video, bwp-video");
    if (media && Number.isFinite(media.currentTime)) {
      return media.currentTime;
    }
    if (typeof ((_b = page == null ? void 0 : page.player) == null ? void 0 : _b.getCurrentTime) === "function") {
      const time = Number(page.player.getCurrentTime());
      return Number.isFinite(time) ? time : null;
    }
    return null;
  }
  function restoreClock(document2, time) {
    var _a;
    if (time == null) {
      return;
    }
    const media = (_a = document2.querySelector) == null ? void 0 : _a.call(document2, "video, bwp-video");
    if (media && Number.isFinite(media.currentTime) && Math.abs(media.currentTime - time) > 1) {
      try {
        media.currentTime = time;
      } catch (e) {
      }
    }
  }
  function startBahamutFeature({ document: document2, settings, ai, getPage, monkey, notify: notify2, watchVideo }) {
    const panel = mountPanel(document2, {
      providers: () => {
        var _a;
        try {
          return ((_a = ai == null ? void 0 : ai.getAIProviders) == null ? void 0 : _a.call(ai)) || [];
        } catch (e) {
          return [];
        }
      },
      search: () => runSearch(),
      "fill-title": () => panel.setQuery(guessSearchTitle(document2.title)),
      merge: () => runMerge({ manual: true }),
      clear: () => clearDanmaku(),
      "match-episode": () => matchCurrentEpisode(),
      "pick-series": (target) => {
        var _a;
        return pickSeries((_a = target == null ? void 0 : target.dataset) == null ? void 0 : _a.sn);
      },
      "pick-episode": (target) => {
        var _a;
        return pickEpisode((_a = target == null ? void 0 : target.dataset) == null ? void 0 : _a.sn);
      },
      remember: () => {
        if (settings == null ? void 0 : settings.options) {
          settings.options.autoLoad = panel.remember();
        }
      }
    });
    const optionsAtStart = readOptions(settings);
    panel.setRemember(optionsAtStart.autoLoad);
    panel.setOffset(optionsAtStart.timeOffset);
    let disposed = false;
    let token = 0;
    let mergeTicket = 0;
    let videoKey = "";
    let series = [];
    let episodes = [];
    let selected = null;
    let originalNico = null;
    let cachedComments = null;
    let cachedSn = "";
    let suppressed = false;
    let attemptedKey = "";
    let resyncs = 0;
    let syncing = false;
    let resyncTimer = 0;
    let unhookPlayer = () => {
    };
    const seenPlayers = /* @__PURE__ */ new WeakSet();
    const cancelled = (myToken) => disposed || myToken !== token;
    function page() {
      return getPage() || {};
    }
    function identity() {
      var _a, _b;
      const current = page();
      const href = ((_a = current.location) == null ? void 0 : _a.href) || ((_b = document2.location) == null ? void 0 : _b.href) || "";
      return readPlaybackIdentity(current, href);
    }
    function currentKey() {
      return bilibiliVideoKey(identity());
    }
    function rememberChecked() {
      const checked = panel.remember();
      if (settings == null ? void 0 : settings.options) {
        settings.options.autoLoad = checked;
      }
      return checked;
    }
    function persistBinding(binding) {
      const options = readOptions(settings);
      const bindings = options.bindings;
      if (binding) {
        bindings[videoKey] = binding;
      } else {
        delete bindings[videoKey];
      }
      saveBindings(settings, bindings);
    }
    function setStatus(text, toast = false) {
      panel.setStatus(text);
      if (toast) {
        notify2 == null ? void 0 : notify2(text);
      }
    }
    function refreshKeyLabel() {
      const binding = readOptions(settings).bindings[videoKey];
      const bound = (binding == null ? void 0 : binding.videoSn.startsWith("nico-")) ? "\u5DF2\u7ED1\u5B9A Niconico " + binding.videoSn.slice(5) : binding ? `\u5DF2\u7ED1\u5B9A ${binding.title || "\u5DF4\u54C8"} ${binding.episodeTitle || ""} sn ${binding.videoSn}` : "\u5C1A\u672A\u7ED1\u5B9A\u5F39\u5E55\u6765\u6E90";
      panel.setKey(`\u5F53\u524D\u89C6\u9891 ${videoKey}
${bound}`);
    }
    function hookPlayer() {
      const player = page().player;
      if (!player || typeof player.on !== "function" || seenPlayers.has(player)) {
        return;
      }
      seenPlayers.add(player);
      const handler = () => scheduleResync();
      for (const eventName of PLAYER_EVENTS) {
        try {
          player.on(eventName, handler);
        } catch (e) {
        }
      }
      const previous = unhookPlayer;
      unhookPlayer = () => {
        previous();
        if (typeof player.off !== "function") {
          return;
        }
        for (const eventName of PLAYER_EVENTS) {
          try {
            player.off(eventName, handler);
          } catch (e) {
          }
        }
      };
    }
    function scheduleResync() {
      if (disposed || !cachedComments || cachedSn !== (selected == null ? void 0 : selected.videoSn)) {
        return;
      }
      window.clearTimeout(resyncTimer);
      resyncTimer = window.setTimeout(() => {
        var _a;
        if (disposed || syncing || !cachedComments || cachedSn !== (selected == null ? void 0 : selected.videoSn) || resyncs >= 3) {
          return;
        }
        const database = getDatabase(page());
        const present = (_a = database == null ? void 0 : database.dmArray) == null ? void 0 : _a.some(
          (item) => String((item == null ? void 0 : item.dmid) || "").startsWith(BAHAMUT_DMID_PREFIX)
        );
        if (present) {
          return;
        }
        resyncs += 1;
        applyComments(cachedComments, selected, token, { quiet: true, ticket: mergeTicket });
      }, 800);
    }
    async function applyComments(comments, episode, myToken, { quiet, ticket } = {}) {
      const stale = () => cancelled(myToken) || ticket != null && ticket !== mergeTicket;
      if (stale()) {
        return null;
      }
      const database = await waitForDatabase(page, 12e3, stale);
      if (!database) {
        if (!quiet && !stale()) {
          setStatus("\u64AD\u653E\u5668\u5F39\u5E55\u8FD8\u6CA1\u5C31\u7EEA\u3002\u5148\u64AD\u653E 5\uFF5E10 \u79D2\uFF0C\u518D\u70B9\u4E00\u6B21\u5408\u5E76\u3002", true);
        }
        return null;
      }
      if (stale()) {
        return null;
      }
      const options = readOptions(settings);
      const clock = readClock(document2, page());
      syncing = true;
      let result;
      try {
        result = await mergeComments(page(), comments, {
          offsetSeconds: panel.offset(),
          fontSize: options.fontSize,
          listPrefix: episode.videoSn.startsWith("nico-") ? "Nico" : options.listPrefix,
          prefixList: options.prefixList,
          sourceId: episode.videoSn
        });
      } finally {
        syncing = false;
      }
      if (stale()) {
        return null;
      }
      restoreClock(document2, clock);
      hookPlayer();
      cachedComments = comments;
      cachedSn = episode.videoSn;
      if (!result.ok && result.reason === "no_db") {
        if (!quiet) {
          setStatus("\u6CA1\u6709\u627E\u5230\u539F\u751F\u5F39\u5E55\u6570\u636E\u5E93\u3002\u5148\u64AD\u653E\u51E0\u79D2\u540E\u518D\u5408\u5E76\u3002");
        }
        return result;
      }
      const listNote = result.list ? "\u53F3\u4FA7\u5217\u8868\u5DF2\u5199\u5165" : "\u53F3\u4FA7\u5217\u8868\u672A\u5C31\u7EEA\uFF08\u753B\u9762\u5DF2\u5408\u5E76\uFF0C\u6253\u5F00\u5F39\u5E55\u5217\u8868\u540E\u518D\u5408\u5E76\u4E00\u6B21\uFF09";
      if (!quiet) {
        setStatus(`\u5DF2\u5408\u5E76 ${result.count} \u6761\u3002\u753B\u9762 ${result.screen} \u6761\uFF0C${listNote}\u3002`, true);
      }
      return result;
    }
    async function runMerge({ manual }) {
      const episode = selected;
      const isNico = episode == null ? void 0 : episode.videoSn.startsWith("nico-");
      if (!episode) {
        setStatus("\u8BF7\u5148\u641C\u7D22\u5DF4\u54C8\u4F5C\u54C1\u5E76\u9009\u96C6\uFF0C\u6216\u89E3\u6790 Niconico \u94FE\u63A5\u3002");
        panel.open();
        return;
      }
      const myToken = token;
      const ticket = ++mergeTicket;
      const stale = () => cancelled(myToken) || ticket !== mergeTicket;
      suppressed = false;
      if (manual) {
        resyncs = 0;
        attemptedKey = videoKey;
      }
      try {
        if (!manual) {
          panel.setStatus(`\u6B63\u5728\u5408\u5E76 ${episode.episodeTitle || episode.videoSn} \u2026`);
        } else {
          setStatus(isNico ? "\u6B63\u5728\u83B7\u53D6 Niconico \u5F39\u5E55\u2026" : "\u6B63\u5728\u83B7\u53D6\u5DF4\u54C8\u5F39\u5E55\u2026");
        }
        let comments;
        let missing = 0;
        if (isNico) {
          const model = manual && panel.model();
          const id = episode.videoSn.slice(5);
          if ((originalNico == null ? void 0 : originalNico.id) !== id) {
            const rows = await loadNicoComments(monkey, id);
            if (stale()) return;
            originalNico = { id, rows };
          }
          comments = originalNico.rows;
          if (model) {
            const translated = await translateComments(
              comments,
              ai.getAIProvider(model),
              stale,
              (done, total) => setStatus(`\u6B63\u5728\u7FFB\u8BD1 Niconico \u5F39\u5E55 ${done}/${total}\u2026`)
            );
            comments = translated.rows;
            missing = translated.missing;
          }
        } else {
          comments = cachedComments && cachedSn === episode.videoSn ? cachedComments : await loadBahamutComments(monkey, episode.videoSn);
        }
        if (stale()) {
          return;
        }
        if (!comments.length) {
          setStatus("\u8FD9\u4E00\u96C6\u6CA1\u6709\u89E3\u6790\u5230\u5F39\u5E55\u3002\u63A5\u53E3\u53EF\u80FD\u6539\u4E86\uFF0C\u6216\u8BE5\u96C6\u786E\u5B9E\u6CA1\u6709\u5F39\u5E55\u3002");
          return;
        }
        const result = await applyComments(comments, episode, myToken, { quiet: false, ticket });
        if (!result || stale()) {
          return;
        }
        if (missing) setStatus(`\u5DF2\u5408\u5E76 ${comments.length} \u6761\uFF0C${missing} \u79CD\u6587\u672C\u7FFB\u8BD1\u5931\u8D25\uFF0C\u5DF2\u4FDD\u7559\u539F\u6587\u3002\u8BF7\u68C0\u67E5\u6A21\u578B\u914D\u7F6E\u3002`, true);
        if (rememberChecked()) {
          persistBinding({
            videoSn: episode.videoSn,
            title: episode.title,
            episodeTitle: episode.episodeTitle,
            episodeNumber: episode.episodeNumber,
            offset: panel.offset()
          });
        } else {
          persistBinding(null);
        }
        refreshKeyLabel();
      } catch (error) {
        if (!stale()) {
          setStatus(`\u5408\u5E76\u5F39\u5E55\u5931\u8D25\uFF1A${errorText(error)}`, true);
        }
      }
    }
    function clearDanmaku() {
      token += 1;
      originalNico = null;
      cachedComments = null;
      cachedSn = "";
      suppressed = true;
      const removed = purgeBahamutDanmaku(page());
      setStatus(
        removed ? `\u5DF2\u6E05\u9664 ${removed} \u6761\u5BFC\u5165\u5F39\u5E55\u3002\u672C\u96C6\u4E0D\u4F1A\u81EA\u52A8\u5408\u5E76\uFF0C\u76F4\u5230\u518D\u6B21\u70B9\u51FB\u5408\u5E76\u3002` : "\u5F53\u524D\u753B\u9762\u6CA1\u6709\u5BFC\u5165\u5F39\u5E55\u3002",
        true
      );
    }
    function pickEpisode(videoSn) {
      var _a;
      const episode = episodes.find((item) => item.indexedId === String(videoSn));
      if (!episode) {
        return;
      }
      const seriesTitle = ((_a = series.find((item) => item.indexedId === episode.indexedId)) == null ? void 0 : _a.title) || (selected == null ? void 0 : selected.title) || "";
      selected = {
        videoSn: episode.indexedId,
        title: seriesTitle,
        episodeTitle: episode.title,
        episodeNumber: episode.episodeNumber
      };
      cachedComments = null;
      cachedSn = "";
      mergeTicket += 1;
      panel.markEpisode(episode.indexedId);
      panel.setStatus(`\u5DF2\u9009\u62E9 ${episode.title}\uFF08sn ${episode.indexedId}\uFF09\u3002\u70B9\u300C\u5408\u5E76\u5230\u5F53\u524D\u89C6\u9891\u300D\u3002`);
    }
    async function pickSeries(videoSn) {
      if (!videoSn) {
        return;
      }
      const myToken = token;
      const chosen = series.find((item) => item.indexedId === String(videoSn));
      panel.setStatus("\u6B63\u5728\u8BFB\u53D6\u5206\u96C6\u2026");
      try {
        episodes = await loadBahamutEpisodes(monkey, videoSn);
      } catch (error) {
        if (!cancelled(myToken)) {
          setStatus(`\u8BFB\u53D6\u5206\u96C6\u5931\u8D25\uFF1A${errorText(error)}`);
        }
        return;
      }
      if (cancelled(myToken)) {
        return;
      }
      if (chosen) {
        series = series.map((item) => item.indexedId === chosen.indexedId ? chosen : item);
      }
      selected = null;
      panel.setEpisodes(episodes, "");
      if (!episodes.length) {
        setStatus("\u6CA1\u6709\u89E3\u6790\u5230\u5206\u96C6\u3002\u53EF\u4EE5\u76F4\u63A5\u628A\u67D0\u4E00\u96C6\u7684 sn \u8D34\u8FDB\u8F93\u5165\u6846\u3002");
        return;
      }
      const duplicated = new Set(episodes.map((item) => item.episodeNumber)).size !== episodes.length;
      setStatus(
        duplicated ? `\u5171 ${episodes.length} \u96C6\u3002\u76F8\u540C\u96C6\u6570\u53EF\u80FD\u662F\u4E0D\u540C\u7248\u672C\uFF0C\u8BF7\u6838\u5BF9 sn\u3002` : `\u5171 ${episodes.length} \u96C6\u3002\u9009\u62E9\u4E00\u96C6\u540E\u5408\u5E76\u3002`
      );
    }
    function matchCurrentEpisode() {
      var _a;
      if (!episodes.length) {
        setStatus("\u5148\u641C\u5230\u4F5C\u54C1\u6216\u89E3\u6790 sn\uFF0C\u624D\u80FD\u6309\u8BDD\u6570\u9009\u62E9\u3002");
        return;
      }
      const heading = ((_a = document2.querySelector("h1")) == null ? void 0 : _a.textContent) || "";
      const episodeNumber = readEpisodeHint([document2.title, heading]);
      if (!episodeNumber) {
        setStatus("\u6CA1\u6709\u4ECE\u5F53\u524D\u6807\u9898\u91CC\u8BFB\u5230\u300C\u7B2CN\u8BDD / \u7B2CN\u96C6\u300D\u3002\u8BF7\u624B\u52A8\u9009\u62E9\u3002");
        return;
      }
      const matches = episodes.filter((item) => item.episodeNumber === episodeNumber);
      if (!matches.length) {
        setStatus(`\u5DF4\u54C8\u5206\u96C6\u91CC\u6CA1\u6709\u7B2C ${episodeNumber} \u96C6\u3002`);
        return;
      }
      pickEpisode(matches[0].indexedId);
      if (matches.length > 1) {
        setStatus(`\u7B2C ${episodeNumber} \u96C6\u6709 ${matches.length} \u4E2A\u7248\u672C\uFF0C\u5DF2\u9009 sn ${matches[0].indexedId}\u3002\u8BF7\u6838\u5BF9\u540E\u518D\u5408\u5E76\u3002`);
      }
    }
    async function runSearch() {
      const query = panel.query().trim();
      if (!query) {
        setStatus("\u8F93\u5165\u7E41\u4F53\u6807\u9898\u3001\u52A8\u753B\u75AF\u94FE\u63A5\uFF0C\u6216\u7EAF\u6570\u5B57 sn\u3002");
        return;
      }
      const myToken = ++token;
      const id = nicoId(query);
      panel.showNico(!!id);
      selected = null;
      series = [];
      episodes = [];
      panel.setSeries([]);
      panel.setEpisodes([], "");
      if (id) {
        selected = { videoSn: "nico-" + id, title: "Niconico", episodeTitle: id };
        setStatus(`\u5DF2\u9009\u62E9 Niconico ${id}\u3002\u9009\u62E9\u539F\u6587\u6216\u7FFB\u8BD1\u6A21\u578B\u540E\u70B9\u51FB\u5408\u5E76\u3002`);
        return;
      }
      const directSn = parseBahamutVideoSn(query);
      try {
        if (directSn) {
          panel.setStatus(`\u6B63\u5728\u89E3\u6790 sn ${directSn} \u2026`);
          episodes = await loadBahamutEpisodes(monkey, directSn);
          if (cancelled(myToken)) {
            return;
          }
          series = [];
          panel.setSeries([]);
          panel.setEpisodes(episodes, "");
          const exact = episodes.find((item) => item.indexedId === directSn);
          if (exact) {
            pickEpisode(directSn);
            setStatus(`\u5DF2\u5B9A\u4F4D sn ${directSn}\u3002\u786E\u8BA4\u96C6\u6570\u540E\u5408\u5E76\u3002`);
          } else if (episodes.length) {
            setStatus("\u8FD9\u4E2A sn \u6253\u5F00\u4E86\u4F5C\u54C1\u5206\u96C6\uFF0C\u4F46\u6CA1\u6709\u6B63\u597D\u7B49\u4E8E\u5B83\u7684\u4E00\u96C6\u3002\u8BF7\u4ECE\u5217\u8868\u91CC\u9009\u3002");
          } else {
            setStatus("\u6CA1\u6709\u8BFB\u5230\u5206\u96C6\u3002\u786E\u8BA4 sn \u662F\u5426\u662F\u52A8\u753B\u75AF\u7684 videoSn\u3002");
          }
          return;
        }
        const traditional = toTraditional(query);
        panel.setStatus(
          traditional === query ? "\u6B63\u5728\u641C\u7D22\u5DF4\u54C8\u59C6\u7279\u2026" : `\u6B63\u5728\u7528\u7E41\u4F53\u300C${traditional}\u300D\u641C\u7D22\u2026`
        );
        series = await searchBahamut(monkey, query);
        if (cancelled(myToken)) {
          return;
        }
        episodes = [];
        selected = null;
        panel.setSeries(series);
        panel.setEpisodes([], "");
        setStatus(
          series.length ? `\u627E\u5230 ${series.length} \u90E8\u3002\u70B9\u4E00\u90E8\u67E5\u770B\u5206\u96C6\u3002` : "\u6CA1\u6709\u7ED3\u679C\u3002\u5DF2\u5148\u641C\u7E41\u4F53\uFF0C\u6CA1\u6709\u547D\u4E2D\u65F6\u518D\u8BD5\u4E86\u539F\u6587\u3002\u4E5F\u53EF\u4EE5\u7C98\u8D34\u94FE\u63A5\u6216 sn\u3002"
        );
      } catch (error) {
        if (!cancelled(myToken)) {
          setStatus(`\u8BF7\u6C42\u5DF4\u54C8\u5931\u8D25\uFF1A${errorText(error)}`);
        }
      }
    }
    async function onVideoChange() {
      const nextKey = currentKey();
      if (nextKey === videoKey) {
        hookPlayer();
        return;
      }
      token += 1;
      originalNico = null;
      videoKey = nextKey;
      suppressed = false;
      cachedComments = null;
      cachedSn = "";
      resyncs = 0;
      selected = null;
      episodes = [];
      series = [];
      panel.setSeries([]);
      panel.setEpisodes([], "");
      const options = readOptions(settings);
      const binding = options.bindings[videoKey];
      panel.showNico(!!(binding == null ? void 0 : binding.videoSn.startsWith("nico-")));
      panel.setOffset(binding ? binding.offset : options.timeOffset);
      panel.setRemember(options.autoLoad);
      refreshKeyLabel();
      hookPlayer();
      if (!binding || !options.autoLoad || suppressed || attemptedKey === videoKey) {
        return;
      }
      attemptedKey = videoKey;
      selected = {
        videoSn: binding.videoSn,
        title: binding.title,
        episodeTitle: binding.episodeTitle,
        episodeNumber: binding.episodeNumber
      };
      panel.setStatus(`\u6B63\u5728\u81EA\u52A8\u5408\u5E76\u5DF2\u8BB0\u4F4F\u7684 ${binding.episodeTitle || binding.videoSn} \u2026`);
      await runMerge({ manual: false });
    }
    const stopWatch = typeof watchVideo === "function" ? watchVideo(() => {
      if (!disposed) {
        onVideoChange();
      }
    }) : null;
    const pollTimer = window.setInterval(() => {
      if (disposed) {
        return;
      }
      placeToggle(document2, panel.toggle);
      if (currentKey() !== videoKey) {
        onVideoChange();
      } else {
        hookPlayer();
      }
    }, 1e3);
    placeToggle(document2, panel.toggle);
    onVideoChange();
    return () => {
      disposed = true;
      token += 1;
      originalNico = null;
      window.clearTimeout(resyncTimer);
      window.clearInterval(pollTimer);
      try {
        stopWatch == null ? void 0 : stopWatch();
      } catch (e) {
      }
      unhookPlayer();
      purgeBahamutDanmaku(page());
      panel.destroy();
    };
  }

  // src/feature/component.mjs
  var PAGE_URLS = [
    "//www.bilibili.com/video/",
    "//www.bilibili.com/bangumi/play/",
    "//www.bilibili.com/cheese/",
    "//www.bilibili.com/medialist/play/watchlater",
    "//www.bilibili.com/list/watchlater",
    "//www.bilibili.com/medialist/play/ml",
    "//www.bilibili.com/list/ml",
    /\/\/www\.bilibili\.com\/medialist\/play\/\d+/,
    /\/\/www\.bilibili\.com\/list\/\d+/,
    /\/\/www\.bilibili\.com\/list\//,
    /\/\/www\.bilibili\.com\/festival\//
  ];
  var VIDEO_TAG = {
    name: "video",
    displayName: "\u89C6\u9891",
    color: "#2196F3",
    icon: "mdi-play-circle-outline",
    order: 1
  };
  var stopFeature = null;
  var lastContext = null;
  function pageWindow() {
    if (typeof unsafeWindow !== "undefined" && unsafeWindow) {
      return unsafeWindow;
    }
    return window;
  }
  function notify(context, message) {
    var _a, _b;
    const Toast = (_b = (_a = context.coreApis) == null ? void 0 : _a.toast) == null ? void 0 : _b.Toast;
    if (!Toast) {
      return;
    }
    try {
      Toast.info(message, "\u5DF4\u54C8\u5F39\u5E55", 3e3);
    } catch (e) {
    }
  }
  function run(context) {
    var _a;
    stopFeature == null ? void 0 : stopFeature();
    stopFeature = startBahamutFeature({
      document,
      ai: (_a = context.coreApis) == null ? void 0 : _a.ai,
      settings: context.settings,
      getPage: pageWindow,
      monkey: (details) => {
        var _a2, _b;
        const request = (_b = (_a2 = context.coreApis) == null ? void 0 : _a2.ajax) == null ? void 0 : _b.monkey;
        if (typeof request !== "function") {
          throw new Error("\u9700\u8981 Bilibili-Evolved \u7684 GM_xmlhttpRequest\uFF08coreApis.ajax.monkey\uFF09");
        }
        return request(details);
      },
      notify: (message) => notify(context, message),
      watchVideo: (callback) => {
        var _a2, _b;
        const videoChange = (_b = (_a2 = context.coreApis) == null ? void 0 : _a2.observer) == null ? void 0 : _b.videoChange;
        if (typeof videoChange === "function") {
          videoChange(callback);
        }
      }
    });
  }
  var component = {
    name: "bahamutDanmakuMerge",
    displayName: "\u5DF4\u54C8\u59C6\u7279\u5F39\u5E55\u5408\u5E76",
    description: "\u628A\u5DF4\u54C8\u59C6\u7279\u52A8\u753B\u75AF\u6216 Niconico \u7684\u5F39\u5E55\u5408\u5E76\u8FDB\u5F53\u524D B \u7AD9\u89C6\u9891\u7684\u539F\u751F\u5F39\u5E55\u3002\u641C\u7D22\u7E41\u4F53\u6807\u9898\uFF0C\u6216\u7C98\u8D34\u52A8\u753B\u75AF\u94FE\u63A5 / sn\u3002Niconico \u652F\u6301 AI \u7FFB\u8BD1\u3002",
    author: {
      name: "\u57FA\u4E8E Danmaku-Anywhere / dango",
      link: "https://github.com/Danmaku-Anywhere/dango"
    },
    tags: [VIDEO_TAG],
    options: {
      autoLoad: {
        defaultValue: true,
        displayName: "\u8BB0\u4F4F\u5E76\u81EA\u52A8\u5408\u5E76\u4E0A\u6B21\u7ED1\u5B9A"
      },
      prefixList: {
        defaultValue: true,
        displayName: "\u53F3\u4FA7\u5217\u8868\u663E\u793A\u6765\u6E90\u524D\u7F00\uFF08\u753B\u9762\u4FDD\u6301\u539F\u6587\uFF09"
      },
      listPrefix: {
        defaultValue: DEFAULT_LIST_PREFIX,
        displayName: "\u5217\u8868\u524D\u7F00"
      },
      timeOffset: {
        defaultValue: 0,
        displayName: "\u65B0\u7ED1\u5B9A\u7684\u9ED8\u8BA4\u65F6\u95F4\u504F\u79FB\uFF08\u79D2\uFF09",
        slider: { min: -180, max: 180, step: 0.1 }
      },
      fontSize: {
        defaultValue: DEFAULT_FONT_SIZE,
        displayName: "\u5B57\u53F7",
        slider: { min: 12, max: 64, step: 1 }
      },
      bindings: {
        defaultValue: "{}",
        hidden: true
      }
    },
    urlInclude: PAGE_URLS,
    entry(context) {
      lastContext = context;
      run(context);
    },
    reload() {
      if (lastContext) {
        run(lastContext);
      }
    },
    unload() {
      stopFeature == null ? void 0 : stopFeature();
      stopFeature = null;
    }
  };

  // src/feature/entry.mjs
  var entry_default = component;
  return __toCommonJS(entry_exports);
})();

exports.component = bahamutDanmakuComponent.default || bahamutDanmakuComponent;
bahamutDanmakuComponent.default || bahamutDanmakuComponent;
