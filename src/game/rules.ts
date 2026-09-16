import { VOCABULARY } from '../data/vocabulary'
import type { QuestionMode, VocabularyWord } from './types'

export const ROUND_SECONDS = 120
export const STARTING_LIVES = 3
export const STORY_FOCUS = 5
export const STORY_RESOLVE = 10

export function shuffle<T>(items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function answerFor(word: VocabularyWord, mode: QuestionMode) {
  return mode === 'meaning-japanese' ? word.japanese : word.meaning
}

export function promptFor(word: VocabularyWord, mode: QuestionMode) {
  return mode === 'meaning-japanese' ? word.meaning : mode === 'reading-meaning' ? word.reading : word.japanese
}

const normalizeText = (value: string) => value.trim().toLowerCase()

/**
 * Every answer that would be correct for the prompt the player sees: the word's
 * own answer plus the answers of pool words that share its prompt text (人 and
 * 方 are both "person"; 暑い and 熱い are both read あつい). None of these may be
 * offered as a distractor, whichever pool word they come from.
 */
export function validAnswers(word: VocabularyWord, pool: VocabularyWord[], mode: QuestionMode) {
  const prompt = normalizeText(promptFor(word, mode))
  const answers = new Set([normalizeText(answerFor(word, mode))])
  pool.forEach((item) => {
    if (normalizeText(promptFor(item, mode)) === prompt) answers.add(normalizeText(answerFor(item, mode)))
  })
  return answers
}

export function makeAnswers(word: VocabularyWord, pool: VocabularyWord[] = VOCABULARY, mode: QuestionMode = 'japanese-meaning'): string[] {
  const correct = validAnswers(word, pool, mode)
  const distractors = shuffle(pool.filter((item) => item !== word))
    .map((item) => answerFor(item, mode))
    .filter((answer, index, all) => all.indexOf(answer) === index && !correct.has(normalizeText(answer)))
    .slice(0, 2)
  return shuffle([answerFor(word, mode), ...distractors])
}

export function pointsFor(combo: number) {
  return 100 + Math.min(combo, 10) * 20
}
