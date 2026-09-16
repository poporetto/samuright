import type { JlptLevel, VocabularyWord } from '../game/types'
import { N5_SUPPLEMENT, VOCABULARY as N5_STORY_VOCABULARY } from './vocabulary'
import N5_DATA from './jlpt/n5.json'
import N4_DATA from './jlpt/n4.json'
import N3_DATA from './jlpt/n3.json'
import N2_DATA from './jlpt/n2.json'
import N1_DATA from './jlpt/n1.json'

export const JLPT_LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1']

export const identityKey = (word: VocabularyWord) => `${word.japanese}|${word.reading}`
const senseKey = (word: VocabularyWord) => `${word.reading}|${word.meaning.trim().toLowerCase()}`

// A word is kept only by the first deck that lists it, so N4–N1 contain only
// vocabulary that is new at that level.
const keptIdentities = new Set<string>()

const withoutEarlierLevels = (deck: VocabularyWord[]) => deck.filter((word) => {
  const identity = identityKey(word)
  if (keptIdentities.has(identity)) return false
  keptIdentities.add(identity)
  return true
})

// The hand-authored story deck comes first so existing chapter indices and
// concise game-friendly meanings remain stable, then the N5 supplement, then the
// community study deck. A community card that only respells a story card (same
// reading and meaning, e.g. 子供 for 子ども) is treated as the same word; its
// identity stays registered so no higher level lists it either.
const mergeN5 = (...decks: VocabularyWord[][]) => {
  const keptSenses = new Set<string>()
  return withoutEarlierLevels(decks.flat()).filter((word) => {
    const sense = senseKey(word)
    if (keptSenses.has(sense)) return false
    keptSenses.add(sense)
    return true
  })
}

export const JLPT_VOCABULARY: Record<JlptLevel, VocabularyWord[]> = {
  N5: mergeN5(N5_STORY_VOCABULARY, N5_SUPPLEMENT, N5_DATA),
  N4: withoutEarlierLevels(N4_DATA),
  N3: withoutEarlierLevels(N3_DATA),
  N2: withoutEarlierLevels(N2_DATA),
  N1: withoutEarlierLevels(N1_DATA),
}
