import type { JlptLevel, VocabularyWord } from '../game/types'
import { VOCABULARY as N5_STORY_VOCABULARY } from './vocabulary'
import N5_DATA from './jlpt/n5.json'
import N4_DATA from './jlpt/n4.json'
import N3_DATA from './jlpt/n3.json'
import N2_DATA from './jlpt/n2.json'
import N1_DATA from './jlpt/n1.json'

export const JLPT_LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1']

const mergeVocabulary = (...decks: VocabularyWord[][]) => {
  const cards = new Map<string, VocabularyWord>()
  decks.flat().forEach((word) => {
    const key = `${word.japanese}|${word.reading}`
    if (!cards.has(key)) cards.set(key, word)
  })
  return Array.from(cards.values())
}

export const JLPT_VOCABULARY: Record<JlptLevel, VocabularyWord[]> = {
  // Keep the hand-authored story vocabulary first so existing chapter indices
  // and concise game-friendly meanings remain stable, then add the broader
  // community N5 study deck for Dojo, Daily Challenge, and the Word Book.
  N5: mergeVocabulary(N5_STORY_VOCABULARY, N5_DATA),
  N4: N4_DATA,
  N3: N3_DATA,
  N2: N2_DATA,
  N1: N1_DATA,
}
