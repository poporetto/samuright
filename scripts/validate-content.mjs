import { build } from 'esbuild'

async function loadTypeScriptModule(entryPoint) {
  const result = await build({
    entryPoints: [entryPoint],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
  })
  const source = Buffer.from(result.outputFiles[0].contents).toString('base64')
  return import(`data:text/javascript;base64,${source}`)
}

const { getChapters } = await loadTypeScriptModule('src/data/chapters.ts')
const { JLPT_LEVELS, JLPT_VOCABULARY, identityKey } = await loadTypeScriptModule('src/data/jlptVocabulary.ts')
const { answerFor, makeAnswers, promptFor, validAnswers } = await loadTypeScriptModule('src/game/rules.ts')

const wordKey = (word) => `${word.japanese}|${word.reading}|${word.meaning}`
// Effective deck sizes after the lower-level-wins merge in jlptVocabulary.ts.
const expectedDeckSizes = { N5: 671, N4: 630, N3: 1753, N2: 1788, N1: 3454 }
const minimumUniqueKanji = { N5: 400, N4: 450, N3: 1000, N2: 1000, N1: 1600 }
const kanjiPattern = /[㐀-䶿一-鿿豈-﫿]/gu
const kanaReadingPattern = /^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u
const japaneseTextPattern = /^[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー々〆ヶヵ〜~]+$/u
const foreignScriptPattern = /[Ͱ-ϿЀ-ӿ]/u
// Leaked dictionary markup: numbered senses ("1. gaudy", "(1) one day") and
// abbreviated JMdict codes such as "(n)", "(uk)", "(abbr)" or "(fr: enquete)".
const enumerationPattern = /^\(?\d+[.)]\s/
const dictionaryTagPattern = /\((?:n|vs|vt|vi|v1|v5[a-z]?|adj-(?:na|i|no)|adv|int|exp|prt|conj|aux-v|suf|pref|ctr|num|uk|abbr|ateji|io|ik|oK|iK|gikun|on-mim|hon|hum|pol|col|fam|arch|sl|vulg|fem|obs|sing|gram|nav\.|phrase|P|X)(?:\s|\))|\((?:fr|de|nl|pt|it|es|ru|ko|zh|en|eng|ger|lat|grc|lit)[:：]/
const balanced = (text) => {
  let depth = 0
  for (const char of text) {
    if (char === '(') depth += 1
    if (char === ')') depth -= 1
    if (depth < 0) return false
  }
  return depth === 0
}

const seenAcrossLevels = new Map()
const modes = ['japanese-meaning', 'meaning-japanese', 'reading-meaning']

for (const level of JLPT_LEVELS) {
  const deck = JLPT_VOCABULARY[level]
  const deckKeys = new Set(deck.map(wordKey))
  const identityKeys = new Set(deck.map(identityKey))
  const chapters = getChapters(level)
  const stages = chapters.flatMap((chapter) => chapter.parts ?? [])

  if (deck.length !== expectedDeckSizes[level]) {
    throw new Error(`${level}: expected ${expectedDeckSizes[level]} cards, found ${deck.length}`)
  }
  if (deckKeys.size !== deck.length) throw new Error(`${level}: deck contains duplicate cards`)
  if (identityKeys.size !== deck.length) throw new Error(`${level}: deck contains duplicate expression-and-reading identities`)
  for (const word of deck) {
    const card = JSON.stringify(word)
    if (!word.japanese.trim() || !word.reading.trim() || !word.meaning.trim()) throw new Error(`${level}: incomplete card: ${card}`)
    if (!japaneseTextPattern.test(word.japanese)) throw new Error(`${level}: expression is not plain Japanese text: ${card}`)
    if (!kanaReadingPattern.test(word.reading)) throw new Error(`${level}: reading is not kana: ${card}`)
    if (foreignScriptPattern.test(word.meaning) || /#NAME\?|TODO/i.test(word.meaning)) throw new Error(`${level}: malformed meaning: ${card}`)
    if (enumerationPattern.test(word.meaning)) throw new Error(`${level}: numbered sense leaked into meaning: ${card}`)
    if (dictionaryTagPattern.test(word.meaning)) throw new Error(`${level}: dictionary tag leaked into meaning: ${card}`)
    if (!balanced(word.meaning)) throw new Error(`${level}: unbalanced parentheses in meaning: ${card}`)
    const earlierLevel = seenAcrossLevels.get(identityKey(word))
    if (earlierLevel) throw new Error(`${level}: ${word.japanese} (${word.reading}) is already listed at ${earlierLevel}`)
    seenAcrossLevels.set(identityKey(word), level)
  }

  const uniqueKanji = new Set(deck.flatMap((word) => word.japanese.match(kanjiPattern) ?? []))
  if (uniqueKanji.size < minimumUniqueKanji[level]) {
    throw new Error(`${level}: expected at least ${minimumUniqueKanji[level]} unique kanji, found ${uniqueKanji.size}`)
  }
  if (new Set(deck.map((word) => word.japanese)).size < 3 || new Set(deck.map((word) => word.meaning)).size < 3) {
    throw new Error(`${level}: deck cannot produce three distinct answer targets in every question mode`)
  }

  // Words that share prompt text (人 and 方 are both "person"; 暑い and 熱い are
  // both あつい) must never be offered as distractors for each other.
  let collisionGroups = 0
  for (const mode of modes) {
    const byPrompt = new Map()
    deck.forEach((word) => {
      const prompt = promptFor(word, mode).trim().toLowerCase()
      byPrompt.set(prompt, [...(byPrompt.get(prompt) ?? []), word])
    })
    for (const group of byPrompt.values()) {
      if (group.length < 2) continue
      collisionGroups += 1
      // A small pool keeps the check fast; the colliding words are always in it.
      const pool = [...group, ...deck.filter((word) => !group.includes(word)).slice(0, 40)]
      for (const word of group) {
        const forbidden = new Set(group.filter((other) => other !== word).map((other) => answerFor(other, mode)))
        for (let attempt = 0; attempt < 6; attempt += 1) {
          const answers = makeAnswers(word, pool, mode)
          if (answers.length !== 3) throw new Error(`${level}: ${word.japanese} (${mode}) produced ${answers.length} answers instead of 3`)
          const ambiguous = answers.filter((answer) => answer !== answerFor(word, mode) && forbidden.has(answer))
          if (ambiguous.length) throw new Error(`${level}: ${word.japanese} (${mode}) offered a second correct answer: ${ambiguous.join(', ')}`)
        }
      }
    }
  }

  if (chapters.length !== 11) throw new Error(`${level}: expected 11 chapters, found ${chapters.length}`)
  if (stages.length !== 33) throw new Error(`${level}: expected 33 stages, found ${stages.length}`)

  for (const stage of stages) {
    if (stage.words.length !== 10) throw new Error(`${level}: ${stage.id} must contain exactly 10 words`)
    for (const word of stage.words) {
      if (!deckKeys.has(wordKey(word))) throw new Error(`${level}: ${stage.id} uses a word outside its selected deck: ${word.japanese}`)
      // Story battles draw distractors from the stage's own ten words.
      for (const mode of modes) {
        const answers = makeAnswers(word, stage.words, mode)
        const correct = validAnswers(word, stage.words, mode)
        const correctCount = answers.filter((answer) => correct.has(answer.trim().toLowerCase())).length
        if (answers.length !== 3 || correctCount !== 1) {
          throw new Error(`${level}: ${stage.id} / ${word.japanese} (${mode}) produced ${answers.length} answers with ${correctCount} correct: ${answers.join(' | ')}`)
        }
      }
    }
  }

  const storyKeys = new Set(stages.flatMap((stage) => stage.words).map(wordKey))
  const expectedStoryCoverage = Math.min(deck.length, stages.length * 10)
  if (storyKeys.size !== expectedStoryCoverage) {
    throw new Error(`${level}: story should deal ${expectedStoryCoverage} unique cards across its stages, found ${storyKeys.size}`)
  }

  console.log(`${level}: ${deck.length} cards; ${uniqueKanji.size} unique kanji; ${collisionGroups} shared-prompt groups guarded; ${storyKeys.size} unique cards across ${stages.length} story stages`)
}
