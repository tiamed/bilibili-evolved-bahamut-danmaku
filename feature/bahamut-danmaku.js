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
    if (!/^\d+$/.test(videoSn)) {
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
  async function searchBahamut(monkey, keyword) {
    const query = String(keyword || "").trim();
    if (!query) {
      return [];
    }
    const payload = await fetchBahamutJson(monkey, bahamutSearchUrl(query));
    return mapSearchPayload(payload);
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
    title.textContent = "\u5DF4\u54C8\u59C6\u7279\u5F39\u5E55";
    header.append(title, button(document2, "\u5173\u95ED", "close", "transparent"));
    const keyLine = document2.createElement("p");
    keyLine.className = "be-bahamut-key";
    const queryLabel = document2.createElement("label");
    queryLabel.textContent = "\u6765\u6E90";
    const query = document2.createElement("input");
    query.type = "text";
    query.dataset.field = "query";
    query.placeholder = "\u7E41\u4F53\u6807\u9898\u3001ani.gamer.com.tw \u94FE\u63A5\u6216 sn";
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
    const actionRow = document2.createElement("div");
    actionRow.className = "be-bahamut-row";
    actionRow.append(
      button(document2, "\u6309\u5F53\u524D\u8BDD\u6570\u9009\u62E9", "match-episode"),
      button(document2, "\u5408\u5E76\u5230\u5F53\u524D\u89C6\u9891", "merge", "primary"),
      button(document2, "\u6E05\u9664\u5DF4\u54C8\u5F39\u5E55", "clear")
    );
    const status = document2.createElement("p");
    status.className = "be-bahamut-status";
    panel.append(header, keyLine, queryLabel, searchRow, series, episodes, offsetLabel, rememberLabel, actionRow, status);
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
  function startBahamutFeature({ document: document2, settings, getPage, monkey, notify: notify2, watchVideo }) {
    const panel = mountPanel(document2, {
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
      const bound = binding ? `\u5DF2\u7ED1\u5B9A ${binding.title || "\u5DF4\u54C8"} ${binding.episodeTitle || ""} sn ${binding.videoSn}` : "\u5C1A\u672A\u7ED1\u5B9A\u5DF4\u54C8\u96C6\u6570";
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
        if (disposed || syncing || !cachedComments || resyncs >= 3) {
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
          listPrefix: options.listPrefix,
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
      if (!episode) {
        setStatus("\u5148\u641C\u7D22\u4F5C\u54C1\u5E76\u9009\u62E9\u4E00\u96C6\uFF0C\u6216\u7C98\u8D34\u5E26 sn \u7684\u52A8\u753B\u75AF\u94FE\u63A5\u3002");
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
          setStatus("\u6B63\u5728\u83B7\u53D6\u5DF4\u54C8\u5F39\u5E55\u2026");
        }
        const comments = cachedComments && cachedSn === episode.videoSn ? cachedComments : await loadBahamutComments(monkey, episode.videoSn);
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
          setStatus(`\u83B7\u53D6\u5DF4\u54C8\u5F39\u5E55\u5931\u8D25\uFF1A${errorText(error)}`, true);
        }
      }
    }
    function clearDanmaku() {
      token += 1;
      cachedComments = null;
      cachedSn = "";
      suppressed = true;
      const removed = purgeBahamutDanmaku(page());
      setStatus(
        removed ? `\u5DF2\u6E05\u9664 ${removed} \u6761\u5DF4\u54C8\u5F39\u5E55\u3002\u672C\u96C6\u4E0D\u4F1A\u81EA\u52A8\u5408\u5E76\uFF0C\u76F4\u5230\u518D\u6B21\u70B9\u51FB\u5408\u5E76\u3002` : "\u5F53\u524D\u753B\u9762\u6CA1\u6709\u5DF4\u54C8\u5F39\u5E55\u3002",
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
      const myToken = token;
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
        panel.setStatus("\u6B63\u5728\u641C\u7D22\u5DF4\u54C8\u59C6\u7279\u2026");
        series = await searchBahamut(monkey, query);
        if (cancelled(myToken)) {
          return;
        }
        episodes = [];
        selected = null;
        panel.setSeries(series);
        panel.setEpisodes([], "");
        setStatus(
          series.length ? `\u627E\u5230 ${series.length} \u90E8\u3002\u70B9\u4E00\u90E8\u67E5\u770B\u5206\u96C6\u3002\u7B80\u4F53\u6807\u9898\u7ECF\u5E38\u6CA1\u6709\u7ED3\u679C\u3002` : "\u6CA1\u6709\u7ED3\u679C\u3002\u5DF4\u54C8\u641C\u7D22\u5BF9\u7B80\u4F53\u5173\u952E\u8BCD\u7ECF\u5E38\u6CA1\u547D\u4E2D\uFF0C\u8BF7\u6362\u7E41\u4F53\u6807\u9898\uFF0C\u6216\u7C98\u8D34\u94FE\u63A5 / sn\u3002"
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
    stopFeature == null ? void 0 : stopFeature();
    stopFeature = startBahamutFeature({
      document,
      settings: context.settings,
      getPage: pageWindow,
      monkey: (details) => {
        var _a, _b;
        const request = (_b = (_a = context.coreApis) == null ? void 0 : _a.ajax) == null ? void 0 : _b.monkey;
        if (typeof request !== "function") {
          throw new Error("\u9700\u8981 Bilibili-Evolved \u7684 GM_xmlhttpRequest\uFF08coreApis.ajax.monkey\uFF09");
        }
        return request(details);
      },
      notify: (message) => notify(context, message),
      watchVideo: (callback) => {
        var _a, _b;
        const videoChange = (_b = (_a = context.coreApis) == null ? void 0 : _a.observer) == null ? void 0 : _b.videoChange;
        if (typeof videoChange === "function") {
          videoChange(callback);
        }
      }
    });
  }
  var component = {
    name: "bahamutDanmakuMerge",
    displayName: "\u5DF4\u54C8\u59C6\u7279\u5F39\u5E55\u5408\u5E76",
    description: "\u628A\u5DF4\u54C8\u59C6\u7279\u52A8\u753B\u75AF\uFF08ani.gamer.com.tw\uFF09\u7684\u5F39\u5E55\u5408\u5E76\u8FDB\u5F53\u524D B \u7AD9\u89C6\u9891\u7684\u539F\u751F\u5F39\u5E55\u3002\u641C\u7D22\u7E41\u4F53\u6807\u9898\uFF0C\u6216\u7C98\u8D34\u52A8\u753B\u75AF\u94FE\u63A5 / sn\u3002\u753B\u9762\u4FDD\u7559\u539F\u6587\uFF0C\u53F3\u4FA7\u5217\u8868\u53EF\u5E26\u3010\u5DF4\u54C8\u3011\u524D\u7F00\u3002",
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
