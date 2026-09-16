import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

const SOURCE_REVISION = 'c42fd9fa3777bfc1775446f7c418d549dfd6e4cf'
const levels = ['n5', 'n4', 'n3', 'n2', 'n1']
const sourceDirectory = process.argv[2]
const outputDirectory = path.resolve('src/data/jlpt')

// Hand corrections for rows that are malformed in the pinned upstream revision.
// Keys use the raw upstream `word` and `reading` fields so a correction can only
// match the exact row it was written for; any key that never matches makes the
// import fail so stale corrections are noticed on a revision bump.
const sourceCorrections = new Map([
  // Placeholder or broken glosses.
  ['n3|いえ|いえ', { meaning: 'no' }],
  ['n1|ヶ月|かげつ', { meaning: 'months (counter)' }],
  ['n1|歳|さい', { meaning: 'years old' }],
  ['n1|畳|じょう', { meaning: 'tatami mats (counter)' }],
  ['n5|厚い|あつい', { meaning: 'thick' }],
  // Upstream kept only the numeral reading (溝 こう = 10^38); the level list
  // intends the everyday word.
  ['n1|溝|こう', { reading: 'みぞ', meaning: 'ditch' }],
  // Mojibake in the expression or reading.
  ['n2|Ͼ立|たいりつ', { japanese: '対立' }],
  ['n3|賛成|Uӣ[い', { reading: 'さんせい' }],
  ['n3|とん|（1000', { reading: 'とん', meaning: 'ton' }],
  // Rows whose reading column holds a part-of-speech note instead of kana. Five
  // of them also carry the gloss of a different homograph (運, 姉妹, 童, 値, 佩),
  // so both fields are restored to the common kana headword.
  ['n3|うん|（感）', { reading: 'うん', meaning: 'yeah' }],
  ['n3|しまい|（終わり）', { reading: 'しまい', meaning: 'the end' }],
  ['n3|しまう|（終わる）', { reading: 'しまう' }],
  ['n3|しまった|（感）', { reading: 'しまった' }],
  ['n3|すみません|（感）', { reading: 'すみません' }],
  ['n3|それ|（接。感）', { reading: 'それ' }],
  ['n3|できる|（可能。出現。発生）', { reading: 'できる' }],
  ['n3|どう|（接。副）', { reading: 'どう', meaning: 'how' }],
  ['n3|ね|（感）', { reading: 'ね', meaning: 'right?' }],
  ['n3|はい|（感）', { reading: 'はい', meaning: 'yes' }],
  ['n3|ふと|（副）', { reading: 'ふと' }],
  ['n3|よろしく|（感）', { reading: 'よろしく', meaning: 'best regards' }],
  ['n2|だいいち|（副）', { reading: 'だいいち', meaning: 'first of all' }],
  ['n2|しいんと|（する）', { reading: 'しいんと' }],
  ['n2|じゅうたん|（カーペット）', { reading: 'じゅうたん' }],
  ['n2|ミリ|（メートル）', { reading: 'ミリ', meaning: 'millimetre' }],
  // Dictionary noise that matched a bare kana headword: the only glosses are a
  // numeral (10^24) and a vulgar sense, neither of which belongs in a level deck.
  ['n1|し|', { drop: true }],
  ['n1|いく|', { drop: true }],
  // A grammar pattern ("より…ほう", glossed "Used for comparison.") rather than a word.
  ['n5|より、ほう|', { drop: true }],
])

// Abbreviated JMdict part-of-speech and usage codes carry no meaning for a
// player and are removed wherever they appear in a gloss.
const droppedTags = new Set([
  'n', 'vs', 'vs-s', 'vs-i', 'vt', 'vi', 'v1', 'v5', 'v5u', 'v5r', 'v5s', 'v5k', 'v5g', 'v5m', 'v5b', 'v5t', 'v5n', 'vk',
  'adj-na', 'adj-i', 'adj-no', 'adj-t', 'adj-f', 'adv', 'adv-to', 'int', 'exp', 'prt', 'conj', 'aux', 'aux-v', 'aux-adj',
  'suf', 'pref', 'ctr', 'num', 'pn', 'uk', 'abbr', 'ateji', 'io', 'ik', 'ok', 'oK', 'iK', 'gikun', 'on-mim', 'id', 'phrase', 'P', 'X',
])

// Abbreviated register markers are useful to a learner, so they are spelled out
// instead of removed.
const expandedTags = new Map([
  ['hon', 'honorific'], ['hum', 'humble'], ['pol', 'polite'], ['col', 'colloquial'], ['fam', 'familiar'],
  ['arch', 'archaic'], ['sl', 'slang'], ['vulg', 'vulgar'], ['fem', 'feminine'], ['obs', 'obsolete'],
  ['derog', 'derogatory'], ['sing', 'singular'], ['pl', 'plural'], ['gram', 'grammar'], ['nav.', 'navigation'],
])

// Language-origin and literal-translation notes such as "(fr: enquete)".
const originNotePattern = /\((?:fr|de|nl|pt|it|es|ru|ko|zh|en|eng|ger|lat|grc|lit)[:：][^)]*\)/g

const kanaPattern = /^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u
const japaneseTextPattern = /^[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー々〆ヶヵ〜~]+$/u

if (!sourceDirectory) {
  throw new Error('Usage: node scripts/import-openjlpt-vocabulary.mjs <openjlpt-json-directory>')
}

// Upstream lists alternatives as "A/B", "A B" or "A(B)"; each is reduced to a
// single spelling, in the order given.
const variants = (value) => String(value ?? '')
  .replace(/\s*\(=.*\)$/, '')
  .split(/[/／]/)
  .flatMap((variant) => variant.trim().split(/\s+/))
  .map((variant) => variant.replace(/[()（）]/g, '').trim())
  .filter(Boolean)

// Upstream split glosses on commas, so a parenthetical note can be cut in half
// across two glosses ("to take (e.g. time" / "etc)"). Drop the truncated note.
const balanceParentheses = (meaning) => {
  let depth = 0
  for (let index = 0; index < meaning.length; index += 1) {
    if (meaning[index] === '(') depth += 1
    if (meaning[index] === ')') {
      if (depth === 0) return balanceParentheses(meaning.slice(index + 1))
      depth -= 1
    }
  }
  return depth > 0 ? meaning.slice(0, meaning.lastIndexOf('(')) : meaning
}

const sanitizeMeaning = (value) => {
  let meaning = String(value ?? '').replace(/\s+/g, ' ').trim()
  meaning = meaning.replace(/^\(?\d+[.)]\s*/, '')
  meaning = balanceParentheses(meaning)
  meaning = meaning.replace(originNotePattern, '')
  meaning = meaning.replace(/\(([^()]*)\)/g, (match, inner) => {
    const tags = inner.trim().split(/\s+/)
    if (tags.length && tags.every((tag) => droppedTags.has(tag))) return ''
    if (tags.length === 1 && expandedTags.has(tags[0])) return `(${expandedTags.get(tags[0])})`
    return `(${inner.trim()})`
  })
  return meaning.replace(/\s+/g, ' ').replace(/^[\s,;:]+|[\s,;:]+$/g, '').trim()
}

// A gloss consisting only of a bare code ("exp", "vi") is a split tag, not a word.
const bareTags = new Set([...droppedTags].filter((tag) => !['phrase', 'id'].includes(tag)))
const isMalformedMeaning = (meaning) => !meaning || bareTags.has(meaning) || /#NAME\?|TODO/i.test(meaning) || /[Ͱ-ϿЀ-ӿ]/u.test(meaning)

await mkdir(outputDirectory, { recursive: true })

const appliedCorrections = new Set()

for (const level of levels) {
  const sourcePath = path.join(sourceDirectory, `${level}.json`)
  const source = JSON.parse(await readFile(sourcePath, 'utf8'))
  const seen = new Set()
  const cards = []

  for (const entry of source) {
    const correctionKey = `${level}|${entry.word ?? ''}|${entry.reading ?? ''}`
    const correction = sourceCorrections.get(correctionKey)
    if (correction) appliedCorrections.add(correctionKey)
    if (correction?.drop) continue

    const spellings = correction?.japanese ? [correction.japanese] : variants(entry.word)
    const sourceReading = correction?.reading ?? variants(entry.reading)[0]
    const glosses = correction?.meaning ? [correction.meaning] : (entry.meanings ?? []).map(sanitizeMeaning)
    const meaning = glosses.find((gloss) => !isMalformedMeaning(gloss))
    if (!spellings.length || !meaning) {
      throw new Error(`${level}: cannot build a card from ${JSON.stringify(entry.word)} / ${JSON.stringify(entry.reading)} / ${JSON.stringify(entry.meanings)}`)
    }

    // A kana-only row has no separate reading, so each spelling reads as itself.
    const candidates = spellings.map((japanese) => ({ japanese, reading: sourceReading || japanese, meaning }))
    const card = candidates.find(({ japanese, reading }) => !seen.has(`${japanese}|${reading}`))
    if (!card) continue // every spelling of this row already exists
    if (!kanaPattern.test(card.reading)) throw new Error(`${level}: reading is not kana: ${JSON.stringify(entry.word)} / ${JSON.stringify(entry.reading)}`)
    if (!japaneseTextPattern.test(card.japanese)) throw new Error(`${level}: expression is not Japanese text: ${JSON.stringify(entry.word)}`)

    seen.add(`${card.japanese}|${card.reading}`)
    cards.push(card)
  }

  const output = `[\n${cards.map((card) => `  ${JSON.stringify(card)}`).join(',\n')}\n]\n`
  await writeFile(path.join(outputDirectory, `${level}.json`), output)
  console.log(`${level.toUpperCase()}: imported ${cards.length} cards`)
}

const staleCorrections = [...sourceCorrections.keys()].filter((key) => !appliedCorrections.has(key))
if (staleCorrections.length) {
  throw new Error(`corrections no longer match the source and must be reviewed: ${staleCorrections.join(', ')}`)
}

await writeFile(
  path.join(outputDirectory, 'SOURCE_REVISION'),
  `${SOURCE_REVISION}\n`,
)
