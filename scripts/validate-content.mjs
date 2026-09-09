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

const chaptersModule = await loadTypeScriptModule('src/data/chapters.ts')
const vocabularyModule = await loadTypeScriptModule('src/data/jlptVocabulary.ts')
const { getChapters } = chaptersModule
const { JLPT_LEVELS, JLPT_VOCABULARY } = vocabularyModule
const wordKey = (word) => `${word.japanese}|${word.reading}|${word.meaning}`
const identityKey = (word) => `${word.japanese}|${word.reading}`
const expectedDeckSizes = { N5: 670, N4: 632, N3: 1784, N2: 1793, N1: 3463 }
const minimumUniqueKanji = { N5: 400, N4: 450, N3: 1000, N2: 1000, N1: 1600 }
const kanjiPattern = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu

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
    if (!word.japanese.trim() || !word.reading.trim() || !word.meaning.trim()) {
      throw new Error(`${level}: deck contains an incomplete card: ${JSON.stringify(word)}`)
    }
    if (/#NAME\?|TODO/i.test(word.meaning) || /[\u0370-\u03ff]/u.test(word.japanese)) {
      throw new Error(`${level}: deck contains malformed source data: ${JSON.stringify(word)}`)
    }
  }

  const uniqueKanji = new Set(deck.flatMap((word) => word.japanese.match(kanjiPattern) ?? []))
  if (uniqueKanji.size < minimumUniqueKanji[level]) {
    throw new Error(`${level}: expected at least ${minimumUniqueKanji[level]} unique kanji, found ${uniqueKanji.size}`)
  }
  if (new Set(deck.map((word) => word.japanese)).size < 3 || new Set(deck.map((word) => word.meaning)).size < 3) {
    throw new Error(`${level}: deck cannot produce three distinct answer targets in every question mode`)
  }

  if (chapters.length !== 11) throw new Error(`${level}: expected 11 chapters, found ${chapters.length}`)
  if (stages.length !== 33) throw new Error(`${level}: expected 33 stages, found ${stages.length}`)

  for (const stage of stages) {
    if (stage.words.length !== 10) throw new Error(`${level}: ${stage.id} must contain exactly 10 words`)
    for (const word of stage.words) {
      if (!deckKeys.has(wordKey(word))) throw new Error(`${level}: ${stage.id} uses a word outside its selected deck: ${word.japanese}`)
    }
  }

  const storyKeys = new Set(stages.flatMap((stage) => stage.words).map(wordKey))
  const expectedStoryCoverage = level === 'N5' ? 150 : Math.min(deck.length, stages.length * 10)
  if (storyKeys.size !== expectedStoryCoverage) {
    throw new Error(`${level}: story should sample ${expectedStoryCoverage} unique cards, found ${storyKeys.size}`)
  }

  console.log(`${level}: ${deck.length} cards; ${uniqueKanji.size} unique kanji; ${storyKeys.size} sampled across ${stages.length} story stages`)
}
