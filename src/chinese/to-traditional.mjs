import { S2T_PAIRS } from './s2t-pairs.mjs'

/**
 * Simplified → Traditional for Bahamut search only.
 *
 * Character pairs are OpenCC's first traditional form (Apache-2.0).
 * A short phrase list overrides the ambiguous first forms that show up in
 * anime titles. Danmaku text is not passed through this function.
 *
 * Known first-form choices, and the phrase that replaces them when needed:
 * - 发 → 發, except 头发 → 頭髮
 * - 干 → 幹, except 干物 → 乾物
 * - 后 → 後, except 皇后 stays 皇后
 * - 只 → 只, except 只狼 / 一只 → 隻
 * - 回 → 回, except 回战 → 迴戰 (咒術迴戰)
 * - 面 → 面, except 拉面 / 面条 / 方便面 / 牛肉面 → 麵
 * - 炼 → 煉, except 炼金 → 鍊金
 * - 里 → 裏, then the Taiwan variant 裡
 * - 钟 → 鍾, except 分钟 → 分鐘
 * - 松 → 松, except 轻松 → 輕鬆
 * - 系 → 系, except 关系 → 關係
 * - 制 → 制, except 制作 → 製作
 */

const CHAR_MAP = new Map()
for (let index = 0; index < S2T_PAIRS.length; index += 2) {
  CHAR_MAP.set(S2T_PAIRS[index], S2T_PAIRS[index + 1])
}

/** OpenCC TWVariants entries that the character map can actually emit. */
const TW_VARIANTS = new Map([
  ['裏', '裡'],
  ['麪', '麵'],
])

const PHRASES = [
  ['咒术回战', '咒術迴戰'],
  ['钢之炼金术师', '鋼之鍊金術師'],
  ['方便面', '方便麵'],
  ['牛肉面', '牛肉麵'],
  ['干物妹', '乾物妹'],
  ['分钟', '分鐘'],
  ['面条', '麵條'],
  ['头发', '頭髮'],
  ['轻松', '輕鬆'],
  ['关系', '關係'],
  ['制作', '製作'],
  ['炼金', '鍊金'],
  ['皇后', '皇后'],
  ['后宫', '後宮'],
  ['后面', '後面'],
  ['之后', '之後'],
  ['然后', '然後'],
  ['里面', '裡面'],
  ['哪里', '哪裡'],
  ['这里', '這裡'],
  ['那里', '那裡'],
  ['拉面', '拉麵'],
  ['回战', '迴戰'],
  ['干物', '乾物'],
  ['只狼', '隻狼'],
  ['一只', '一隻'],
  ['一周', '一週'],
].sort((a, b) => b[0].length - a[0].length)

function convertChar(char) {
  const traditional = CHAR_MAP.get(char) || char
  return TW_VARIANTS.get(traditional) || traditional
}

/** Convert a search keyword. Already-traditional text is returned unchanged. */
export function toTraditional(text) {
  const input = String(text ?? '')
  let index = 0
  let output = ''
  while (index < input.length) {
    let phrase = null
    for (const [from, to] of PHRASES) {
      if (input.startsWith(from, index)) {
        phrase = [from, to]
        break
      }
    }
    if (phrase) {
      output += phrase[1]
      index += phrase[0].length
      continue
    }
    output += convertChar(input[index])
    index += 1
  }
  return output
}
