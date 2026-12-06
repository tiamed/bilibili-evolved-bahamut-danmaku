import esbuild from 'esbuild'
import { mkdirSync, writeFileSync } from 'node:fs'

const result = await esbuild.build({
  entryPoints: ['src/feature/entry.mjs'],
  bundle: true,
  format: 'iife',
  globalName: 'bahamutDanmakuComponent',
  platform: 'browser',
  target: 'es2018',
  legalComments: 'none',
  write: false,
})

const bundled = result.outputFiles[0].text
const banner = `/**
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
`
const feature = `${banner}${bundled}
exports.component = bahamutDanmakuComponent.default || bahamutDanmakuComponent;
bahamutDanmakuComponent.default || bahamutDanmakuComponent;
`

mkdirSync('feature', { recursive: true })
writeFileSync('feature/bahamut-danmaku.js', feature)
console.log(`wrote feature/bahamut-danmaku.js (${feature.length} bytes)`)
