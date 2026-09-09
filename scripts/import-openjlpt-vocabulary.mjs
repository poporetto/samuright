import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

const SOURCE_REVISION = 'c42fd9fa3777bfc1775446f7c418d549dfd6e4cf'
const levels = ['n5', 'n4', 'n3', 'n2', 'n1']
const sourceDirectory = process.argv[2]
const outputDirectory = path.resolve('src/data/jlpt')
const sourceCorrections = new Map([
  ['n3|いえ|いえ', { meaning: 'no' }],
  ['n2|Ͼ立|たいりつ', { japanese: '対立' }],
  ['n1|ヶ月|かげつ', { meaning: 'months (counter)' }],
  ['n1|歳|さい', { meaning: 'years old' }],
  ['n1|畳|じょう', { meaning: 'tatami mats (counter)' }],
])

if (!sourceDirectory) {
  throw new Error('Usage: node scripts/import-openjlpt-vocabulary.mjs <openjlpt-json-directory>')
}

const firstVariant = (value) => String(value ?? '')
  .split('/')[0]
  .replace(/\s*\(=.*\)$/, '')
  .trim()

const compactMeaning = (value) => String(value ?? '')
  .replace(/\s+/g, ' ')
  .trim()

await mkdir(outputDirectory, { recursive: true })

for (const level of levels) {
  const sourcePath = path.join(sourceDirectory, `${level}.json`)
  const source = JSON.parse(await readFile(sourcePath, 'utf8'))
  const seen = new Set()
  const cards = []

  for (const entry of source) {
    let japanese = firstVariant(entry.word)
    const reading = firstVariant(entry.reading) || japanese
    let meaning = compactMeaning(entry.meanings?.[0])
    const correction = sourceCorrections.get(`${level}|${japanese}|${reading}`)
    japanese = correction?.japanese ?? japanese
    meaning = correction?.meaning ?? meaning
    if (!japanese || !reading || !meaning) continue

    const key = `${japanese}|${reading}`
    if (seen.has(key)) continue
    seen.add(key)
    cards.push({ japanese, reading, meaning })
  }

  const output = `[\n${cards.map((card) => `  ${JSON.stringify(card)}`).join(',\n')}\n]\n`
  await writeFile(path.join(outputDirectory, `${level}.json`), output)
  console.log(`${level.toUpperCase()}: imported ${cards.length} cards`)
}

await writeFile(
  path.join(outputDirectory, 'SOURCE_REVISION'),
  `${SOURCE_REVISION}\n`,
)
