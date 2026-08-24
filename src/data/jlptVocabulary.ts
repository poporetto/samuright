import type { JlptLevel, VocabularyWord } from '../game/types'
import { VOCABULARY as N5 } from './vocabulary'
import N4_DATA from './jlpt/n4.json'
import N3_DATA from './jlpt/n3.json'
import N2_DATA from './jlpt/n2.json'
import N1_DATA from './jlpt/n1.json'

export const JLPT_LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1']

export const JLPT_VOCABULARY: Record<JlptLevel, VocabularyWord[]> = {
  N5,
  N4: N4_DATA,
  N3: N3_DATA,
  N2: N2_DATA,
  N1: N1_DATA,
}
