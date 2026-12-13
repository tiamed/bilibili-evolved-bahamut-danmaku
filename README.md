# 巴哈姆特弹幕合并

这是一个可以导入 [Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved) **功能库**的组件。看 B 站视频或番剧时，把 [巴哈姆特动画疯](https://ani.gamer.com.tw)（Bahamut Anime）的弹幕合并进当前播放器的原生弹幕，不另画一层弹幕。

仓库：<https://github.com/tiamed/bilibili-evolved-bahamut-danmaku>

导入文件：

- [`feature/bahamut-danmaku.js`](feature/bahamut-danmaku.js)

它不是对 Bilibili-Evolved 的 fork，也不需要给上游提 PR 才能用。功能库的「本地浏览 / 链接添加」会执行这个文件，并读取导出的组件（需要有 `entry`）。

## 导入到功能库

1. 安装官方 Bilibili-Evolved 油猴脚本，并确认它在当前视频页已经生效。
2. 打开任意 B 站页面，进入脚本设置，打开 **功能库**。
3. 点 **本地浏览**，选择本仓库的 `feature/bahamut-danmaku.js`。
4. 看到「已安装组件『巴哈姆特弹幕合并』」后，**刷新**正在看的视频或番剧页。
5. 组件默认开启。播放 **5～10 秒**，等播放器弹幕引擎就绪。入口 **巴哈弹幕** 在点赞 / 投币 / 收藏那一行的末尾（收藏后面的操作之后），不盖住收藏。页面很窄时只留图标。找不到这行时，按钮改挂在播放器右上角。

也可以把这一个 js 单独打成 zip，再用「本地浏览」选择 zip。功能库会读取压缩包里的第一个文件。

**链接添加**：在功能库里点「链接添加」，粘贴 `main` 上的 GitHub raw 地址（一行一个）：

```
https://raw.githubusercontent.com/tiamed/bilibili-evolved-bahamut-danmaku/main/feature/bahamut-danmaku.js
```

官方脚本的 `@connect` 已包含 `raw.githubusercontent.com`。本地浏览仍然可用：选择仓库里的 `feature/bahamut-danmaku.js`。

组件只在普通视频、番剧、课堂、稍后再看 / 收藏夹连播这些带播放器的页面运行，范围与内置「弹幕合并器」一致，并多了课堂播放页。

## 导入 Niconico 弹幕和 AI 翻译

1. 打开「巴哈弹幕」，在来源栏粘贴 `https://www.nicovideo.jp/watch/so47136832` 或 `so47136832`，点「搜索 / 解析」。支持 sm、so、nm 编号，纯数字的 Niconico 视频请贴完整链接，裸数字仍指巴哈 sn。
2. 默认保留原文。要译成简体中文，请先在 Bilibili-Evolved 的「AI 模型配置」里配置模型，再解析链接并在面板中选择该模型。旧版脚本没有 `coreApis.ai` 时仍可导入原文。
3. 设置时间偏移，点「合并到当前视频」。右侧列表默认显示【Nico】。每个 B 站视频同时绑定一个外部来源，重新合并会替换此前导入的弹幕。

组件读取视频页，再向 `public.nvcomment.nicovideo.jp/v1/threads` 请求当前可见弹幕，不回溯历史。若油猴提示跨域权限，请允许 `www.nicovideo.jp` 和 `public.nvcomment.nicovideo.jp`。

选模型后每次手动合并都会将去重后的弹幕正文每批最多 30 条发送给模型，可能产生费用。翻译失败的部分保留原文。记住绑定只保存来源和偏移等信息，自动合并使用原文，不调用模型。

## 绑定巴哈集数

打开「巴哈弹幕」面板后，用下面任一方式对上当前这一集：

- **搜索标题**。简体关键词会先转成繁体再请求，输入框里仍是你打的字。繁体没有结果时，再试一次原文。点「填入当前标题」只会把页面标题填进输入框，不会自动搜。弹幕正文保持动画疯返回的原文，不做简繁转换。
- **粘贴链接或 sn**。支持 `https://ani.gamer.com.tw/animeVideo.php?sn=38250`、`sn=38250`，或一串纯数字。数字会当成这一集的 `videoSn`，并拉出该作品的分集列表。
- **按当前话数选择**。从页面标题里的「第 N 话 / 第 N 集」去对巴哈分集。同一集数若有多组（不同版本、不同 `videoSn`），会先选中第一组，并提示你核对 sn。
- **记住绑定**。勾选「记住并在下次自动合并」后，成功合并会把「当前 B 站视频（bvid 或 ep + cid）→ 巴哈 videoSn、集标题、时间偏移」写进组件设置。下次打开同一集会自动再合并。点「清除导入弹幕」只清掉画面上的巴哈弹幕，并在这次观看里暂停自动合并，直到你再点合并。取消勾选再合并，会删掉这一集的绑定。

分集按钮上会写出 `第N集 · sn …`。上游会把所有分组摊平，所以同一个「第 1 集」可能出现两次，sn 不同。这是动画疯的返回形状，不是去重错误。

## 合并怎样进播放器

数据来自动画疯自己的接口，一次取完一集，没有分页：

| 用途 | 方法 | 地址 |
| --- | --- | --- |
| 搜索 | GET | `https://api.gamer.com.tw/mobile_app/anime/v1/search.php?kw=` |
| 分集 | GET | `https://api.gamer.com.tw/anime/v1/video.php?videoSn=` |
| 弹幕 | GET | `https://api.gamer.com.tw/anime/v1/danmu.php?geo=TW,HK&videoSn=` |

字段映射与 [Danmaku-Anywhere dango 的 bahamut manifest](https://github.com/Danmaku-Anywhere/dango/blob/master/packages/dango-manifests/src/manifests/bahamut.json) 一致：

- `time` 的单位是 **0.1 秒**，除以 10 后才是播放时间（秒）。
- `position`：`1` 顶部（模式 5），`2` 底部（模式 4），其他为滚动（模式 1）。
- `color`：`#RRGGBB` 转成整数；缺颜色或无法解析时用白色。
- `text` 是弹幕正文，`userid` 写进规范行，不显示在画面上。
- 参考 manifest **不映射** 巴哈的 `size`。画面字号默认 25，可在组件设置里改。

写入播放器时，对齐 Bilibili-Evolved **弹幕合并器** 的原生项，而不是自绘弹幕层：

- 调用 `player.danmaku.getDanmakuX().manager.dataBase.addList`。
- `stime` 是毫秒，等于「映射后的秒数 + 这一集的时间偏移」，并且不会小于 0。
- 画面上的正文是原文。
- 右侧列表默认加 `【巴哈】` 前缀（前缀文字可改，也可以关掉）。列表时间会减去播放器的 `dmStartOffset`。
- 这些弹幕的 `dmid` 以 `bahamutdm_` 开头。内置弹幕合并器用的是 `dmmerger_`，两边互不清掉对方。
- 播放器如果重新载入弹幕，组件会再写回已取到的这一份，避免被冲掉。

组件设置里还可以改：是否自动合并、列表前缀、新绑定的默认偏移、字号。某一集在面板里改过的偏移会跟绑定一起保存，优先于「新绑定的默认偏移」。

## 跨域

不使用公开代理。请求走 Evolved 的 `coreApis.ajax.monkey`，也就是油猴的 `GM_xmlhttpRequest`。

官方脚本的 `@connect` 里包含 `*`，所以可以直接请求 `api.gamer.com.tw`。请求只附加 manifest 里的那个公开 App User-Agent（客户端标识，不是密钥），没有 cookie，也没有签名。

如果某个 Evolved 分支删掉了 `@connect *`，需要自己加上 `@connect api.gamer.com.tw`。浏览器扩展版如果没有这个域名的主机权限，请求会失败。不要把请求改到来历不明的 CORS 代理上。

## 限制

- **登录**：这条接口在参考实现里不登录。只有登录后才出现的弹幕，这里拿不到。
- **地区**：`geo=TW,HK` 只是查询要哪些地区的弹幕。动画疯网页本身经常有区域限制。这个组件不提供代理，也不绕过登录或地区封锁。你的网络访问不了 `api.gamer.com.tw` 时，合并会失败。
- **搜索**：请求前会把简体转成繁体。一对多的字用常见写法，个别词另有覆盖：`头发` 用髮、`干物` 用乾、`皇后` 保持皇后、`回战` 用迴、`只狼` 用隻、`拉面` 用麵、`炼金` 用鍊。转错时会再搜你输入的原文，也可以直接贴链接或 sn。
- **频率**：一集一次请求，响应里就是全部弹幕。不要连续猛点。条数很多时会分批写入，避免卡住页面。
- **接口变化**：路径、JSON 形状或 `time` 的单位一变，映射会空掉或时间错位。`npm test` 用固定响应钉住当前映射，方便发现这种变化；它不能发现线上接口已经改了。
- **播放器变化**：按钮在点赞那一行的末尾，找不到就挂在播放器右上角。合并依赖播放器的 `addList`。右侧列表还要能找到 `dmListStore`；找不到时只有画面上有弹幕，状态行会说明。
- **时停**：内置弹幕合并器的「时停」只认 `dmmerger_` 弹幕。巴哈弹幕不进那套时停，偏移用本面板的秒数。

## 开发

```bash
npm install
npm test
```

`npm test` 会先打包 `feature/bahamut-danmaku.js`，再检查：

- 简体搜索词怎样转成繁体，以及实际发给巴哈的关键词
- 巴哈搜索、分集、弹幕响应怎样变成规范的 `{ p, m }`
- 时间、模式、颜色、偏移怎样变成播放器上的 `stime` / `mode` / `color`
- 写入时保留内置合并器的弹幕，并清掉自己的旧弹幕
- 打包结果能被功能库那种 `exports` / `eval` 方式认成组件

测试向量来自 dango 的 `bahamut.test.ts` 和它公开的响应形状，不是在线抓取。

## 许可与归属

本仓库代码使用 [MIT 许可](LICENSE)。

- 简体转繁体的字表来自 [OpenCC](https://github.com/BYVoid/OpenCC) 的 `STCharacters.txt`（Apache-2.0，只保留每个简体字的第一个繁体写法）。许可文本见 `src/chinese/OPENCC.LICENSE`。
- 巴哈的地址、查询参数和字段映射，依据 [Danmaku-Anywhere/dango](https://github.com/Danmaku-Anywhere/dango) 的 `packages/dango-manifests` bahamut manifest 及其测试（MIT，Copyright (c) 2023-present Mr-Quin）。这里按那个契约重新实现了映射，没有复制 dango 引擎。
- 原生弹幕项的字段和「画面原文、列表带【前缀】、`addList`」的合并方式，对齐 [the1812/Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved) 的弹幕合并器（MIT，the1812）。没有把该组件的注入实现搬过来。
