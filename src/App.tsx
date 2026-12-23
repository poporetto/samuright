import { useCallback, useEffect, useRef, useState } from 'react'
import type Phaser from 'phaser'
import { getChapters, type Chapter, type ChapterPart, type DialogueLine } from './data/chapters'
import { createGame } from './game/createGame'
import { gameEvents } from './game/events'
import { ROUND_SECONDS, STARTING_LIVES, STORY_FOCUS, STORY_RESOLVE } from './game/rules'
import type { Feedback, HudState, JlptLevel, RoundSummary, RunMode, VocabularyWord } from './game/types'
import { emptyProfile, masteryFor, masteryLabel, updateMastery, wordKey, type LearningProfile, type SessionRecord } from './game/learning'
import { JLPT_LEVELS, JLPT_VOCABULARY } from './data/jlptVocabulary'
import { ACHIEVEMENTS, dateKey, emptyProgression, rankForXp, rewardRound, type PlayerProgression } from './game/progression'
import { readLocal, removeLocal, saveLocal } from './game/storage'
import { CRESTS, unlockedCrests, type CrestId } from './game/crests'
import { setMusicEnabled, setMusicMood, setMusicPaused, unlockMusic, type MusicMood } from './game/music'

type Screen = 'start' | 'level' | 'journey' | 'dojo' | 'dialogue' | 'game' | 'epilogue' | 'results' | 'review' | 'wordbook' | 'history' | 'achievements' | 'settings' | 'licenses'
type Progress = { unlocked: number; completed: string[]; completedParts: string[]; bestScores: Record<string, number>; companionMet: boolean }
const defaultProgress: Progress = { unlocked: 1, completed: [], completedParts: [], bestScores: {}, companionMet: false }
const musicMoodForScreen = (screen: Screen): MusicMood => screen === 'game' ? 'battle' : screen === 'epilogue' || screen === 'results' ? 'victory' : screen === 'start' || screen === 'level' ? 'menu' : 'journey'
const initialHud: HudState = { score: 0, lives: STARTING_LIVES, combo: 0, secondsLeft: ROUND_SECONDS, current: { japanese: '食べる', reading: 'たべる', meaning: 'to eat' }, prompt: '食べる', promptLabel: 'Slash the meaning of', promptReading: 'たべる', mode: 'japanese-meaning', focus: STORY_FOCUS, maxFocus: STORY_FOCUS, resolve: STORY_RESOLVE, maxResolve: STORY_RESOLVE, battlePhase: 1, crestCharges: 2, availableCrests: [], usedCrests: [] }
const gameLogo = `${import.meta.env.BASE_URL}assets/branding/kotodo-logo-v1.png`
const mascotAnimation = `${import.meta.env.BASE_URL}assets/mascot/ren-v18-consistent-strip.png`
const MASCOT_FRAME_COUNT = 28
const companionAnimation = `${import.meta.env.BASE_URL}assets/mascot/companion-core-smooth-v5-strip.png`
const companionGoofyAnimation = `${import.meta.env.BASE_URL}assets/mascot/companion-goofy-downtime-v11-centered-strip.png`
const companionReactionAnimation = `${import.meta.env.BASE_URL}assets/mascot/companion-reactions-v2-centered-strip.png`
const COMPANION_FRAME_COUNT = 20
const COMPANION_REACTION_FRAME_COUNT = 32
const MASCOT_SLASH_RESET_MS = 440
const renDialogueArtwork = `${import.meta.env.BASE_URL}assets/characters/ren-dialogue-art-v1.webp`
const hanaDialogueArtwork = `${import.meta.env.BASE_URL}assets/characters/hana-dialogue-pouch-art-v2.webp`
const startScreenKeyArt = `${import.meta.env.BASE_URL}assets/backgrounds/start-screen-key-art-v1.webp`
const castArtwork: Record<string, string> = {
  'iwao-jubei': `${import.meta.env.BASE_URL}assets/characters/cast/iwao-jubei.webp`,
  saburo: `${import.meta.env.BASE_URL}assets/characters/cast/saburo.webp`,
  'ashigaru-foot-soldier': `${import.meta.env.BASE_URL}assets/characters/cast/ashigaru-foot-soldier.webp`,
  'false-collector': `${import.meta.env.BASE_URL}assets/characters/cast/false-collector.webp`,
  'mizuno-kichiro': `${import.meta.env.BASE_URL}assets/characters/cast/mizuno-kichiro.webp`,
  'lady-shizuru': `${import.meta.env.BASE_URL}assets/characters/cast/lady-shizuru.webp`,
  'takamine-harunobu': `${import.meta.env.BASE_URL}assets/characters/cast/takamine-harunobu.webp`,
  'genzo-masatsugu': `${import.meta.env.BASE_URL}assets/characters/cast/genzo-masatsugu.webp`,
  'akane-tomoe': `${import.meta.env.BASE_URL}assets/characters/cast/akane-tomoe-indigo-b-cast-style-v2.png`,
  masanori: `${import.meta.env.BASE_URL}assets/characters/cast/masanori.webp`,
  'takamine-nobumasa': `${import.meta.env.BASE_URL}assets/characters/cast/takamine-nobumasa.webp`,
}
const speakerArtwork: Partial<Record<string, string>> = {
  REN: renDialogueArtwork,
  HANA: hanaDialogueArtwork,
  JŪBEI: castArtwork['iwao-jubei'],
  SABURŌ: castArtwork.saburo,
  ASHIGARU: castArtwork['ashigaru-foot-soldier'],
  'FALSE COLLECTOR': castArtwork['false-collector'],
  KICHIROU: castArtwork['mizuno-kichiro'],
  SHIZURU: castArtwork['lady-shizuru'],
  HARU: castArtwork['takamine-harunobu'],
  HARUNOBU: castArtwork['takamine-harunobu'],
  GENZOU: castArtwork['genzo-masatsugu'],
  AKANE: castArtwork['akane-tomoe'],
  MASANORI: castArtwork.masanori,
  NOBUMASA: castArtwork['takamine-nobumasa'],
}
const chapterBackgrounds: Record<number, string> = {
  1: `${import.meta.env.BASE_URL}assets/backgrounds/chapter-1-eastern-road-v1.webp`,
  2: `${import.meta.env.BASE_URL}assets/backgrounds/chapter-2-river-crossing-v1.webp`,
  3: `${import.meta.env.BASE_URL}assets/backgrounds/chapter-3-lantern-town-v1.webp`,
  4: `${import.meta.env.BASE_URL}assets/backgrounds/chapter-4-bamboo-dojo-v1.webp`,
  5: `${import.meta.env.BASE_URL}assets/backgrounds/chapter-5-foxfire-inn-v1.webp`,
  6: `${import.meta.env.BASE_URL}assets/backgrounds/chapter-6-lordless-village-v1.webp`,
  7: `${import.meta.env.BASE_URL}assets/backgrounds/chapter-7-crimson-pass-v1.webp`,
  8: `${import.meta.env.BASE_URL}assets/backgrounds/chapter-8-white-heron-castle-v1.webp`,
  9: `${import.meta.env.BASE_URL}assets/backgrounds/chapter-9-broken-alliance-v1.webp`,
  10: `${import.meta.env.BASE_URL}assets/backgrounds/chapter-10-golden-dojo-v1.webp`,
  11: `${import.meta.env.BASE_URL}assets/backgrounds/chapter-11-road-home-v1.webp`,
}

const storyCrests: Partial<Record<number, { kanji: string; title: string }>> = {
  4: { kanji: '風', title: 'Wind' },
  5: { kanji: '火', title: 'Fire' },
  6: { kanji: '地', title: 'Earth' },
  7: { kanji: '水', title: 'Water' },
  8: { kanji: '空', title: 'Void' },
}

const loadProgress = (level: JlptLevel): Progress => {
  try {
    const saved = JSON.parse(readLocal(`samuright-progress-${level.toLowerCase()}`) ?? (level === 'N5' ? readLocal('samuright-progress') : '') ?? '') as Progress
    const prefix = (id: string) => id.startsWith('n5-') ? id : `n5-${id}`
    const completed = level === 'N5' ? (saved.completed ?? []).map(prefix) : saved.completed ?? []
    const bestScores = level === 'N5' ? Object.fromEntries(Object.entries(saved.bestScores ?? {}).map(([id, score]) => [prefix(id), score])) : saved.bestScores ?? {}
    const legacyChapterOneComplete = completed.some((id) => id.endsWith('-eastern-road'))
    const legacyChapterTwoComplete = completed.some((id) => id.endsWith('-river-crossing'))
    const legacyChapterThreeComplete = completed.some((id) => id.endsWith('-lantern-town'))
    const legacyChapterFourComplete = completed.some((id) => id.endsWith('-bamboo-dojo'))
    const legacyChapterFiveComplete = completed.some((id) => id.endsWith('-foxfire-inn'))
    const legacyChapterSixComplete = completed.some((id) => id.endsWith('-lordless-village'))
    const levelPrefix = level.toLowerCase()
    const migratedChapterOneParts = legacyChapterOneComplete ? ['departure', 'five-masters', 'first-lesson'].map((id) => `${levelPrefix}-eastern-road-${id}`) : []
    const migratedChapterTwoParts = legacyChapterTwoComplete ? ['disobedient-river', 'ordinary-traveller', 'river-wolf'].map((id) => `${levelPrefix}-river-crossing-${id}`) : []
    const migratedChapterThreeParts = legacyChapterThreeComplete ? ['lantern-gate', 'market-pursuit', 'captains-judgment'].map((id) => `${levelPrefix}-lantern-town-${id}`) : []
    const migratedChapterFourParts = legacyChapterFourComplete ? ['master-in-the-mist', 'broken-rhythm', 'discipline-crest'].map((id) => `${levelPrefix}-bamboo-dojo-${id}`) : []
    const migratedChapterFiveParts = legacyChapterFiveComplete ? ['room-with-two-doors', 'stranger-by-firelight', 'perception-crest'].map((id) => `${levelPrefix}-foxfire-inn-${id}`) : []
    const migratedChapterSixParts = legacyChapterSixComplete ? ['empty-granary', 'unjust-tithe', 'compassion-crest'].map((id) => `${levelPrefix}-lordless-village-${id}`) : []
    const completedParts = Array.from(new Set([...(saved.completedParts ?? []), ...migratedChapterOneParts, ...migratedChapterTwoParts, ...migratedChapterThreeParts, ...migratedChapterFourParts, ...migratedChapterFiveParts, ...migratedChapterSixParts]))
    const chapterOrder = ['eastern-road', 'river-crossing', 'lantern-town', 'bamboo-dojo', 'foxfire-inn', 'lordless-village', 'crimson-pass', 'white-heron-castle', 'broken-alliance', 'golden-dojo', 'road-home']
    const highestCompleted = chapterOrder.reduce((highest, slug, index) => completed.some((id) => id.endsWith(`-${slug}`)) ? Math.max(highest, index + 1) : highest, 0)
    const unlocked = Math.max(saved.unlocked ?? 1, Math.min(chapterOrder.length, highestCompleted + 1))
    return { ...defaultProgress, ...saved, completed, completedParts, bestScores, unlocked }
  }
  catch { return defaultProgress }
}
const loadLearning = (): LearningProfile => {
  try { const saved = JSON.parse(readLocal('samuright-learning-v1') ?? ''); return saved?.version === 1 ? saved : emptyProfile() }
  catch { return emptyProfile() }
}
const loadPlayerProgression = (): PlayerProgression => {
  try { const saved = JSON.parse(readLocal('samuright-player-v1') ?? ''); return saved?.version === 1 ? { ...emptyProgression(), ...saved } : emptyProgression() }
  catch { return emptyProgression() }
}
const dailyDeck = (words: VocabularyWord[], level: JlptLevel) => {
  const seed = `${dateKey()}-${level}`
  const score = (word: VocabularyWord) => [...`${seed}-${wordKey(word)}`].reduce((total, char) => ((total * 31) + char.charCodeAt(0)) >>> 0, 7)
  return [...words].sort((a, b) => score(a) - score(b)).slice(0, 12)
}
const formatTime = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
/**
 * Width of a prompt in units of its font size, so CSS can shrink long ones to
 * the space beside the crest buttons. Japanese stays on one line, one unit per
 * character. English wraps, so it depends on its longest word and total length.
 */
const promptUnits = (prompt: string, english: boolean) => english
  ? Math.max(...prompt.split(/\s+/).map((word) => word.length * .8), Math.sqrt(prompt.length) * 1.5)
  : prompt.length
const uniqueWords = (words: VocabularyWord[]) => Array.from(new Map(words.map((word) => [wordKey(word), word])).values())

function PixelPortrait({ pose = 0, className = '' }: { pose?: number; className?: string }) {
  const frame = Math.min(3, Math.max(0, pose))
  return <div className={`pixel-portrait ${className}`} aria-hidden="true"><div style={{ backgroundImage: `url(${mascotAnimation})`, backgroundPosition: `${(frame / (MASCOT_FRAME_COUNT - 1)) * 100}% center` }} /></div>
}

function CompanionPortrait({ frame = 0, className = '', animation = companionAnimation }: { frame?: number; className?: string; animation?: string }) {
  const frameCount = animation === companionReactionAnimation ? COMPANION_REACTION_FRAME_COUNT : COMPANION_FRAME_COUNT
  const safeFrame = Math.min(frameCount - 1, Math.max(0, frame))
  return <div className={`companion-portrait ${className}`} aria-hidden="true"><div style={{ backgroundImage: `url(${animation})`, backgroundSize: `${frameCount * 100}% 100%`, backgroundPosition: `${(safeFrame / (frameCount - 1)) * 100}% center` }} /></div>
}

type CompanionReactionKind = 'idle' | 'cheer' | 'clumsy' | 'incorrect' | 'missed'
type CompanionReaction = { kind: CompanionReactionKind; cue: number }

const companionReactionFrames: Record<CompanionReactionKind, number[]> = {
  idle: [0, 0, 0, 3, 3, 0],
  cheer: [4, 5, 6, 7],
  clumsy: [8, 9, 10, 11],
  incorrect: [12, 13, 14, 15],
  missed: [16, 17, 18, 19],
}

const companionReactionFrameMs: Record<CompanionReactionKind, number> = {
  idle: 520,
  cheer: 100,
  clumsy: 125,
  incorrect: 125,
  missed: 135,
}

const companionReactionHoldMs: Record<Exclude<CompanionReactionKind, 'idle'>, number> = {
  cheer: 520,
  clumsy: 680,
  incorrect: 680,
  missed: 740,
}

function CompanionMascot({ reaction }: { reaction: CompanionReaction }) {
  const [frame, setFrame] = useState(0)
  const [animation, setAnimation] = useState(companionAnimation)
  useEffect(() => {
    const sequence = companionReactionFrames[reaction.kind]
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setAnimation(companionAnimation)
    if (reducedMotion) { setFrame(reaction.kind === 'idle' ? 0 : sequence[sequence.length - 1]); return }
    let index = 0
    setFrame(sequence[0])
    let timer: number | null = window.setInterval(() => {
      if (reaction.kind !== 'idle' && index === sequence.length - 1) {
        if (timer !== null) window.clearInterval(timer)
        timer = null
        return
      }
      index = (index + 1) % sequence.length
      setFrame(sequence[index])
    }, companionReactionFrameMs[reaction.kind])
    let goofyTimer: number | null = null
    let returnTimer: number | null = null
    const scheduleGoofyMoment = () => {
      goofyTimer = window.setTimeout(() => {
        if (timer !== null) window.clearInterval(timer)
        const activity = Math.floor(Math.random() * 13)
        const activityAnimation = activity < 5 ? companionGoofyAnimation : companionReactionAnimation
        const activityStart = (activity < 5 ? activity : activity - 5) * 4
        let activityFrame = 0
        setAnimation(activityAnimation)
        setFrame(activityStart)
        timer = window.setInterval(() => {
          activityFrame += 1
          if (activityFrame >= 4) {
            if (timer !== null) window.clearInterval(timer)
            timer = null
            return
          }
          setFrame(activityStart + activityFrame)
        }, 520)
        returnTimer = window.setTimeout(() => {
          setAnimation(companionAnimation)
          index = 0
          setFrame(sequence[0])
          timer = window.setInterval(() => {
            index = (index + 1) % sequence.length
            setFrame(sequence[index])
          }, companionReactionFrameMs.idle)
          scheduleGoofyMoment()
        }, 2550)
      }, 6500 + Math.floor(Math.random() * 3500))
    }
    if (reaction.kind === 'idle') scheduleGoofyMoment()
    return () => {
      if (timer !== null) window.clearInterval(timer)
      if (goofyTimer !== null) window.clearTimeout(goofyTimer)
      if (returnTimer !== null) window.clearTimeout(returnTimer)
    }
  }, [reaction.cue, reaction.kind])
  return <CompanionPortrait className={`companion-mascot companion-mascot--${reaction.kind} ${animation !== companionAnimation ? 'companion-mascot--goofy' : ''}`} frame={frame} animation={animation} />
}

function Mascot({ state, dx = 0, dy = 0 }: { state: 'idle' | 'track' | 'slash'; dx?: number; dy?: number }) {
  const [frame, setFrame] = useState(0)
  const speed = Math.hypot(dx, dy)
  const vertical = Math.abs(dy) > Math.abs(dx) * .72
  const direction = vertical ? (dy < 0 ? (dx > 0 ? 'upRight' : 'up') : (dx > 0 ? 'downRight' : 'down')) : dx < 0 ? 'left' : 'right'
  const directionStart = { left: 4, right: 8, up: 12, down: 16, upRight: 20, downRight: 24 }[direction]
  useEffect(() => {
    if (state === 'track') { setFrame(speed < 2 ? 1 : directionStart + (speed > 24 ? 1 : 0)); return }
    const sequence = state === 'slash' ? [directionStart, directionStart + 1, directionStart + 2, directionStart + 3] : [0, 1, 2, 1, 3, 1]
    const duration = state === 'slash' ? 76 : 360
    let index = 0
    setFrame(sequence[0])
    const timer = window.setInterval(() => {
      if (state === 'slash' && index === sequence.length - 1) return window.clearInterval(timer)
      index = (index + 1) % sequence.length; setFrame(sequence[index])
    }, duration)
    return () => window.clearInterval(timer)
  }, [directionStart, speed, state])
  const angle = Math.max(-7, Math.min(7, dy * 0.22))
  return <div className={`mascot mascot--${state}`} style={{ '--mascot-angle': `${angle}deg` } as React.CSSProperties} aria-hidden="true">
    <div className="mascot__sprite" style={{ backgroundImage: `url(${mascotAnimation})`, backgroundPosition: `${(frame / (MASCOT_FRAME_COUNT - 1)) * 100}% center` }} />
  </div>
}

// Small UI icons are inline SVG rather than symbol characters: iOS system fonts
// lack several of the glyphs the web build was relying on (◖ ◷ ⌄ and emoji).
const ICON_PATHS: Record<string, React.ReactNode> = {
  flame: <path d="M12 3c.4 3.2 3.6 4.6 3.6 8.4a3.6 3.6 0 1 1-7.2 0c0-1 .3-1.9.8-2.6.3 1 .9 1.6 1.7 1.8C10.4 8.4 10 6 12 3z" fill="currentColor" stroke="none" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" /></>,
  star: <path d="M12 2.5c.6 4.6 3 7 7.5 9.5-4.5 2.5-6.9 4.9-7.5 9.5-.6-4.6-3-7-7.5-9.5 4.5-2.5 6.9-4.9 7.5-9.5z" fill="currentColor" stroke="none" />,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  'chevron-up': <path d="M6 14.5l6-6 6 6" />,
  'chevron-down': <path d="M6 9.5l6 6 6-6" />,
  back: <path d="M14.5 5.5L8 12l6.5 6.5" />,
  pause: <path d="M9 6.5v11M15 6.5v11" strokeWidth="2.8" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" strokeWidth="2.6" />,
  diamond: <path d="M12 4.5l7.5 7.5-7.5 7.5L4.5 12z" />,
}

function Icon({ name }: { name: keyof typeof ICON_PATHS }) {
  return <svg className="ui-icon" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON_PATHS[name]}</svg>
}

/** One pip per point so a health bar reads as a count, not a gauge. */
function Pips({ value, max, label, className = '' }: { value: number; max: number; label: string; className?: string }) {
  return <i className={`hud-pips ${className}`} role="img" aria-label={`${label}: ${value} of ${max}`}>{Array.from({ length: max }, (_, index) => <em key={index} className={index < value ? 'is-full' : undefined} />)}</i>
}

// Inline so it renders identically everywhere; iOS system fonts lack the ◖ glyph.
function SoundIcon({ muted }: { muted: boolean }) {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5H4z" fill="currentColor" stroke="none" />
    {muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <><path d="M15.5 9.2a4 4 0 0 1 0 5.6" /><path d="M18.3 6.5a8 8 0 0 1 0 11" /></>}
  </svg>
}

function GameLogo({ compact = false }: { compact?: boolean }) {
  return <div className={`brand${compact ? ' brand--small' : ''}`}><img src={gameLogo} alt="Kotodō — The Way of Words" width={2172} height={724} draggable={false} /></div>
}

function StartScreen({ sound, setSound, onStory, onDojo, onAbout }: { sound: boolean; setSound: (value: boolean) => void; onStory: () => void; onDojo: () => void; onAbout: () => void }) {
  const beginWithAudio = (action: () => void) => { void unlockMusic(); action() }
  return <main className="screen start-screen">
    <div className="start-key-art" aria-hidden="true"><img src={startScreenKeyArt} alt="" draggable="false" /></div>
    <button className="icon-button sound-button" onClick={() => beginWithAudio(() => setSound(!sound))} aria-label={sound ? 'Mute sound' : 'Enable sound'}><SoundIcon muted={!sound} /></button>
    <GameLogo />
    <section className="start-copy"><p className="eyebrow">A journey through words.</p><h1 lang="ja">旅</h1><p className="translation">the journey</p><div className="mode-actions"><button className="primary-button" onClick={() => beginWithAudio(onStory)}>STORY MODE</button><button className="dojo-button" onClick={() => beginWithAudio(onDojo)}><span>DOJO MODE</span><small>Quick training · High score</small></button></div><p className="swipe-hint"><span>↔</span> Swipe through the right answer</p><button className="text-button start-about" onClick={onAbout}>About &amp; licenses</button></section>
  </main>
}

const levelDetails: Record<JlptLevel, { label: string; description: string }> = {
  N5: { label: 'Beginner', description: 'Everyday actions and essential verbs' },
  N4: { label: 'Elementary', description: 'Common situations and wider expression' },
  N3: { label: 'Intermediate', description: 'Natural conversation and abstract ideas' },
  N2: { label: 'Upper intermediate', description: 'Detailed, formal, and nuanced language' },
  N1: { label: 'Advanced', description: 'Complex and highly expressive vocabulary' },
}

function LevelScreen({ selected, onSelect, onBack }: { selected: JlptLevel; onSelect: (level: JlptLevel) => void; onBack: () => void }) {
  return <main className="screen level-screen"><SubHeader title="Choose Your Path" onBack={onBack} />
    <header><p className="eyebrow">YOUR JAPANESE LEVEL</p><h1>Where should your journey begin?</h1><p>You can change this later. Each path uses a different vocabulary deck.</p></header>
    <section className="level-list">{JLPT_LEVELS.map((level) => <button className={selected === level ? 'is-selected' : ''} onClick={() => onSelect(level)} key={level}><b>{level}</b><span><strong>{levelDetails[level].label}</strong><small>{levelDetails[level].description}</small></span><i>›</i></button>)}</section>
    <PixelPortrait className="level-mascot" />
  </main>
}

function DojoScreen({ level, onLevelChange, onStart, onBack }: { level: JlptLevel; onLevelChange: (level: JlptLevel) => void; onStart: () => void; onBack: () => void }) {
  return <main className="screen dojo-screen"><SubHeader title="Dojo Mode" onBack={onBack} />
    <header className="dojo-heading"><p className="eyebrow"><span lang="ja">自由稽古</span> · FREE TRAINING</p><h1>Two-Minute Trial</h1><p>Sharpen speed, accuracy, and combos with your full {level} vocabulary deck.</p></header>
    <nav className="dojo-levels" aria-label="Select Japanese level">{JLPT_LEVELS.map((option) => <button type="button" className={option === level ? 'is-selected' : ''} aria-pressed={option === level} onClick={() => onLevelChange(option)} key={option}>{option}</button>)}</nav>
    <section className="dojo-trial"><div className="dojo-mon" lang="ja">道</div><span><small>SELECTED TRIAL</small><strong>Two-Minute Trial</strong><p>Three lives · Increasing speed · High score</p></span></section>
    <section className="dojo-rules"><div><b>02:00</b><small>TIME</small></div><div><b>3</b><small>FOCUS</small></div><div><b>{JLPT_VOCABULARY[level].length.toLocaleString()}</b><small>{level} WORDS</small></div></section>
    <button className="primary-button" onClick={onStart}>BEGIN TRAINING</button><PixelPortrait className="dojo-mascot" />
  </main>
}

function JourneyScreen({ progress, profile, player, level, chapters, words, onChapter, onPart, onFocus, onDaily, onOpen, onBack }: { progress: Progress; profile: LearningProfile; player: PlayerProgression; level: JlptLevel; chapters: Chapter[]; words: VocabularyWord[]; onChapter: (chapter: Chapter) => void; onPart: (chapter: Chapter, part: ChapterPart) => void; onFocus: () => void; onDaily: () => void; onOpen: (screen: Screen) => void; onBack: () => void }) {
  const weakCount = words.filter((word) => (masteryFor(profile, word)?.level ?? 0) < 2 && (masteryFor(profile, word)?.seen ?? 0) > 0).length
  const mastered = words.filter((word) => (masteryFor(profile, word)?.level ?? 0) >= 4).length
  const rank = rankForXp(player.xp); const dailyDone = player.dailyCompletedDate === dateKey()
  const campaignComplete = chapters.length > 0 && progress.completed.includes(chapters[chapters.length - 1].id)
  const firstOpenChapter = chapters.find((chapter) => chapter.number <= progress.unlocked && chapter.parts?.some((part) => !progress.completedParts.includes(part.id)))
    ?? chapters.find((chapter) => chapter.number <= progress.unlocked && chapter.parts?.length)
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(firstOpenChapter?.id ?? null)
  return <main className="screen journey-screen">
    <button className="icon-button screen-back" type="button" onClick={onBack} aria-label="Back to start screen"><Icon name="back" /></button>
    <header className="journey-header"><GameLogo compact /><p className="eyebrow">REN'S JOURNEY</p><h1>Choose a chapter or stage</h1></header>
    {campaignComplete && <section className="journey-complete"><b lang="ja">剣聖</b><span><small>JOURNEY COMPLETE</small><strong>Ren has become a Sword Saint</strong><p>The road continues wherever there is more to learn.</p></span></section>}
    <section className="player-rank"><span><b>RANK {rank.level}</b><small>{rank.title}</small></span><i><em style={{ width: `${rank.percent}%` }} /></i><strong><Icon name="flame" /> {player.streak}</strong></section>
    <section className="chapter-list">
      {chapters.map((chapter) => {
        const unlocked = chapter.number <= progress.unlocked
        const complete = progress.completed.includes(chapter.id)
        const completedPartCount = chapter.parts?.filter((part) => progress.completedParts.includes(part.id)).length ?? 0
        const expanded = chapter.id === expandedChapterId
        return <div className={`chapter-group ${expanded ? 'is-expanded' : ''}`} key={chapter.id}>
          <button className={`chapter-node ${complete ? 'is-complete' : ''}`} disabled={!unlocked} onClick={() => chapter.parts?.length ? setExpandedChapterId(expanded ? null : chapter.id) : onChapter(chapter)} aria-expanded={chapter.parts?.length ? expanded : undefined}>
            <span className="chapter-number">{complete ? <Icon name="check" /> : unlocked ? chapter.number : <Icon name="diamond" />}</span>
            <span><small>CHAPTER {chapter.number}</small><strong>{chapter.title}</strong><i lang="ja">{chapter.japaneseTitle}</i><em>{chapter.description}</em></span>
            {chapter.parts ? <b>{completedPartCount}/{chapter.parts.length}<small> STAGES</small><span aria-hidden="true"><Icon name={expanded ? 'chevron-up' : 'chevron-down'} /></span></b> : progress.bestScores[chapter.id] ? <b>{progress.bestScores[chapter.id].toLocaleString()}</b> : null}
          </button>
          {expanded && unlocked && chapter.parts && <div className="chapter-parts-inline">
            {chapter.parts.map((part, index) => {
              const partComplete = progress.completedParts.includes(part.id)
              const partUnlocked = index === 0 || progress.completedParts.includes(chapter.parts![index - 1].id)
              const roman = ['I', 'II', 'III'][index] ?? String(index + 1)
              return <button className={`chapter-part-node ${partComplete ? 'is-complete' : ''}`} disabled={!partUnlocked} onClick={() => onPart(chapter, part)} key={part.id}>
                <span>{partComplete ? <Icon name="check" /> : partUnlocked ? roman : <Icon name="diamond" />}</span>
                <div><small>STAGE {roman}</small><strong>{part.title}</strong><p>{part.description}</p><em>{part.words.length} words</em></div>
                <b aria-hidden="true">›</b>
              </button>
            })}
          </div>}
        </div>
      })}
    </section>
    <button className={`daily-cta ${dailyDone ? 'is-complete' : ''}`} onClick={onDaily} disabled={dailyDone}><span>{dailyDone ? <><Icon name="check" /> DAILY TRAINING COMPLETE</> : <><Icon name="sun" /> DAILY CHALLENGE</>}</span><b>{dailyDone ? 'Return tomorrow' : '12 words · 60 sec · +75 XP'}</b></button>
    <nav className="learning-nav"><button onClick={() => onOpen('wordbook')}>WORD BOOK <b>{mastered}/{words.length}</b></button><button onClick={() => onOpen('achievements')}>CRESTS <b>{player.achievements.length}/6</b></button><button onClick={() => onOpen('settings')}>{level} · <Icon name="gear" /></button></nav>
    {weakCount > 0 && <button className="focus-cta" onClick={onFocus}><span>FOCUS TRAINING</span><b>{weakCount} weak words · 45 sec</b></button>}
    <div className="journey-mascot" aria-hidden="true"><img src={renDialogueArtwork} alt="" draggable="false" /></div>
  </main>
}

function DialogueScreen({ chapter, lines, onContinue, onBack, phase = 'CHAPTER' }: { chapter: Chapter; lines: DialogueLine[]; onContinue: () => void; onBack?: () => void; phase?: 'CHAPTER' | 'EPILOGUE' }) {
  const [line, setLine] = useState(0)
  const next = () => line < lines.length - 1 ? setLine(line + 1) : onContinue()
  const activeLine = lines[line]
  const speaker = activeLine.speaker.toLowerCase()
  const artwork = speakerArtwork[activeLine.speaker]
  const displaySpeaker = activeLine.speaker === 'NARRATOR' ? 'NARRATOR' : chapter.number === 1 && activeLine.speaker === 'JŪBEI' ? 'WANDERING SWORDSMAN' : activeLine.speaker
  return <main className="screen dialogue-screen">
    <div className="dialogue-background" aria-hidden="true">
      <img src={chapterBackgrounds[chapter.number]} alt="" draggable="false" />
    </div>
    {onBack && <button className="icon-button screen-back" type="button" onClick={onBack} aria-label="Back to journey"><Icon name="back" /></button>}
    <button className="dialogue-skip" type="button" onClick={onContinue} aria-label={phase === 'EPILOGUE' ? 'Skip to results' : 'Skip to battle'}>SKIP</button>
    <header className="dialogue-heading"><p className="eyebrow">{phase === 'EPILOGUE' ? `CHAPTER ${chapter.number} · EPILOGUE` : `CHAPTER ${chapter.number}`}</p><h1>{chapter.title}</h1><p className="chapter-japanese" lang="ja">{chapter.japaneseTitle}</p></header>
    {artwork && <div key={`${speaker}-${line}`} className={`dialogue-art dialogue-art--${speaker}`} aria-hidden="true">
      <img src={artwork} alt="" draggable="false" />
    </div>}
    <button className={`dialogue-box ${activeLine.speaker === 'NARRATOR' ? 'dialogue-box--narrator' : ''}`} type="button" onClick={next} aria-label={`${displaySpeaker}: ${activeLine.text}. Continue dialogue.`}>
      <span>{displaySpeaker}</span><p aria-live="polite">{activeLine.text}</p><small>{line + 1} / {lines.length} · TAP TO CONTINUE</small>
    </button>
  </main>
}

function GameScreen({ sound, chapter, words, profile, runMode, companionMet, availableCrests, onComplete, onLeave }: { sound: boolean; chapter: Chapter; words: VocabularyWord[]; profile: LearningProfile; runMode: RunMode; companionMet: boolean; availableCrests: CrestId[]; onComplete: (result: RoundSummary) => void; onLeave: () => void }) {
  const host = useRef<HTMLDivElement>(null); const game = useRef<Phaser.Game | null>(null)
  const companionTimer = useRef<number | null>(null); const mascotTimer = useRef<number | null>(null); const opponentTimer = useRef<number | null>(null); const battleTimer = useRef<number | null>(null); const feedbackTimer = useRef<number | null>(null); const correctCheerCount = useRef(0)
  const [hud, setHud] = useState(initialHud); const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [mascot, setMascot] = useState<{ state: 'idle' | 'track' | 'slash'; dx?: number; dy?: number }>({ state: 'idle' })
  const [companionReaction, setCompanionReaction] = useState<CompanionReaction>({ kind: 'idle', cue: 0 })
  const [opponentLine, setOpponentLine] = useState<string | null>(chapter.opponent.opening)
  const [battleCue, setBattleCue] = useState<{ title: string; message: string } | null>(null)
  // The scene only listens once it has built its first question, so pausing waits for that.
  const [ready, setReady] = useState(false); const [paused, setPaused] = useState(false)
  const changePaused = useCallback((value: boolean) => { setPaused(value); gameEvents.emit('pause', { paused: value }) }, [])
  useEffect(() => {
    if (!ready) return
    const pauseWhenHidden = () => { if (document.hidden) changePaused(true) }
    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden)
  }, [changePaused, ready])
  const showCompanion = runMode === 'chapter' ? chapter.number >= 2 : companionMet
  const masterEncounter = runMode === 'chapter' && chapter.opponent.masterEncounter === true
  // The HUD fits one short word per bar, so an opponent goes by the last word of their name; master duels add the stance number.
  const opponentLabel = chapter.opponent.hidden ? 'PRACTICE' : `${chapter.opponent.name.split(' ').pop()}${masterEncounter ? ` ${['I', 'II', 'III'][hud.battlePhase - 1] ?? hud.battlePhase}` : ''}`.toUpperCase()
  useEffect(() => {
    correctCheerCount.current = 0
    const showOpponentLine = (line: string, duration = 1900) => {
      if (opponentTimer.current !== null) window.clearTimeout(opponentTimer.current)
      setOpponentLine(line)
      opponentTimer.current = window.setTimeout(() => {
        setOpponentLine(null)
        opponentTimer.current = null
      }, duration)
    }
    if (runMode === 'chapter' && !chapter.opponent.hidden) showOpponentLine(chapter.opponent.opening, 2800)
    const clearFeedbackTimer = () => { if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current); feedbackTimer.current = null }
    const offHud = gameEvents.on('hud', (value) => {
      setHud(value); setReady(true)
      // A mistake keeps its answer up until the next question arrives, however long a pause lasts.
      setFeedback((current) => current?.type === 'correct' ? current : null)
    })
    const offFeedback = gameEvents.on('feedback', (value) => {
      clearFeedbackTimer(); setFeedback(value)
      if (value.type === 'correct') feedbackTimer.current = window.setTimeout(() => setFeedback(null), 520)
      if (masterEncounter) showOpponentLine(value.type === 'correct' ? chapter.opponent.pressured : chapter.opponent.counter)
      if (!showCompanion) return

      if (companionTimer.current !== null) {
        window.clearTimeout(companionTimer.current)
        companionTimer.current = null
      }

      let kind: Exclude<CompanionReactionKind, 'idle'>
      if (value.type === 'correct') {
        correctCheerCount.current += 1
        kind = correctCheerCount.current % 4 === 0 ? 'clumsy' : 'cheer'
      } else {
        kind = value.type
      }

      setCompanionReaction((current) => ({ kind, cue: current.cue + 1 }))
      companionTimer.current = window.setTimeout(() => {
        setCompanionReaction((current) => ({ kind: 'idle', cue: current.cue + 1 }))
        companionTimer.current = null
      }, companionReactionHoldMs[kind])
    })
    const offComplete = gameEvents.on('complete', onComplete)
    const offBattle = gameEvents.on('battle', (cue) => {
      if (battleTimer.current !== null) window.clearTimeout(battleTimer.current)
      setBattleCue(cue)
      battleTimer.current = window.setTimeout(() => { setBattleCue(null); battleTimer.current = null }, cue.type === 'ability' ? 1700 : 2100)
    })
    const offMascot = gameEvents.on('mascot', (value) => {
      setMascot(value)
      if (mascotTimer.current !== null) {
        window.clearTimeout(mascotTimer.current)
        mascotTimer.current = null
      }
      if (value.state === 'slash') mascotTimer.current = window.setTimeout(() => {
        setMascot({ state: 'idle' })
        mascotTimer.current = null
      }, MASCOT_SLASH_RESET_MS)
    })
    if (host.current) game.current = createGame(host.current, sound, words, profile, runMode, runMode === 'chapter' ? chapter.opponent.id : undefined, masterEncounter, availableCrests)
    return () => { offHud(); offFeedback(); offComplete(); offBattle(); offMascot(); clearFeedbackTimer(); if (companionTimer.current !== null) window.clearTimeout(companionTimer.current); if (mascotTimer.current !== null) window.clearTimeout(mascotTimer.current); if (opponentTimer.current !== null) window.clearTimeout(opponentTimer.current); if (battleTimer.current !== null) window.clearTimeout(battleTimer.current); game.current?.destroy(true); game.current = null }
  }, [availableCrests, chapter.opponent.counter, chapter.opponent.hidden, chapter.opponent.id, chapter.opponent.opening, chapter.opponent.pressured, masterEncounter, onComplete, profile, runMode, showCompanion, sound, words])
  return <main className={`screen game-screen game-screen--${runMode}`}><div ref={host} className="game-canvas" />
    <header className="hud">
      <span className="hud-stat"><b><Icon name="star" /> {hud.score.toLocaleString()}</b><small>SCORE</small></span>
      <span className="hud-stat combo"><b>×{hud.combo}</b><small>COMBO</small></span>
      <span className="hud-vitals">
        <small><b>REN</b><Pips value={hud.focus} max={hud.maxFocus} label="Ren’s focus" /></small>
        {runMode === 'chapter' && <small><b>{opponentLabel}</b><Pips value={hud.resolve} max={hud.maxResolve} label={`${opponentLabel} resolve`} className="resolve-pips" /></small>}
      </span>
      <span className="hud-stat"><b><Icon name="clock" /> {formatTime(hud.secondsLeft)}</b><small>TIME LEFT</small></span>
    </header>
    <div className="chapter-chip">{runMode === 'focus' ? 'Focus Training' : runMode === 'daily' ? 'Daily Challenge' : runMode === 'dojo' ? 'Dojo Mode' : chapter.title}</div>
    <section className={`question question--${hud.mode}`} aria-live="polite"><p>{hud.promptLabel}</p><h2 lang={hud.mode === 'meaning-japanese' ? 'en' : 'ja'} style={{ '--prompt-units': promptUnits(hud.prompt, hud.mode === 'meaning-japanese') } as React.CSSProperties}>{hud.prompt}</h2>{hud.promptReading && <small lang="ja">{hud.promptReading}</small>}</section>
    {hud.availableCrests.length > 0 && <nav className="crest-rail" aria-label={`Crest techniques. ${hud.crestCharges} charges remaining`}><small>{hud.crestCharges} / 2</small>{hud.availableCrests.map((crest) => { const detail = CRESTS[crest]; const used = hud.usedCrests.includes(crest); return <button key={crest} type="button" className={`crest-button crest-button--${crest} ${used ? 'is-used' : ''}`} disabled={used || hud.crestCharges <= 0} onClick={() => gameEvents.emit('crest', { crest })} aria-label={`${detail.name} Crest: ${detail.technique}. ${detail.shortEffect}. ${used ? 'Already used' : 'Tap to activate'}`}><b lang="ja">{detail.kanji}</b><span>{detail.name}</span></button> })}</nav>}
    {runMode === 'chapter' && !chapter.opponent.hidden && opponentLine && <aside key={opponentLine} className="battle-opponent" aria-live="polite"><div className="battle-opponent__portrait"><img src={castArtwork[chapter.opponent.id]} alt={chapter.opponent.name} /></div><div className="battle-opponent__bubble"><span>{chapter.opponent.name}</span><small>{chapter.opponent.title}</small><p>{opponentLine}</p></div></aside>}
    {battleCue && <div key={battleCue.title} className="battle-cue" aria-live="assertive"><b>{battleCue.title}</b><span>{battleCue.message}</span></div>}
    {feedback && <div className={`feedback feedback--${feedback.type}`}>{feedback.type === 'correct' ? <><span lang="ja">正解</span><small>CORRECT</small></> : <><small>{feedback.message}</small><b lang="ja">{feedback.word.japanese}</b>{feedback.word.reading !== feedback.word.japanese && <i lang="ja">{feedback.word.reading}</i>}<strong>{feedback.word.meaning}</strong></>}</div>}{showCompanion && <CompanionMascot key={`${companionReaction.kind}-${companionReaction.cue}`} reaction={companionReaction} />}<Mascot {...mascot} />
    {ready && <button className="icon-button pause-button" type="button" onClick={() => changePaused(true)} aria-label="Pause"><Icon name="pause" /></button>}
    {paused && <section className="pause-overlay" role="dialog" aria-modal="true" aria-labelledby="pause-title"><div><h1 id="pause-title">Paused</h1><p>If you leave now, this round will not be saved.</p><button className="primary-button" type="button" autoFocus onClick={() => changePaused(false)}>RESUME</button><button className="secondary-button" type="button" onClick={onLeave}>{runMode === 'dojo' ? 'LEAVE TRAINING' : 'LEAVE BATTLE'}</button></div></section>}
  </main>
}

function SubHeader({ title, onBack }: { title: string; onBack: () => void }) { return <header className="sub-header"><button onClick={onBack}>‹</button><h1>{title}</h1><span /></header> }

function WordbookScreen({ profile, words, level, onBack }: { profile: LearningProfile; words: VocabularyWord[]; level: JlptLevel; onBack: () => void }) {
  const [selected, setSelected] = useState<VocabularyWord | null>(null)
  return <main className="screen library-screen"><SubHeader title={`${level} Word Book`} onBack={onBack} /><p className="library-summary">Mastered {words.filter((w) => (masteryFor(profile, w)?.level ?? 0) >= 4).length} of {words.length}</p>
    <section className="word-grid">{words.map((word) => { const mastery = masteryFor(profile, word) ?? { level: 0, seen: 0, correct: 0, streak: 0, lastSeen: 0 }; return <button onClick={() => setSelected(word)} key={wordKey(word)}><b lang="ja">{word.japanese}</b><small lang="ja">{word.reading}</small><span className={`mastery mastery--${mastery.level}`}>{masteryLabel(mastery.level)}</span></button> })}</section>
    {selected && <div className="word-modal" onClick={() => setSelected(null)}><section onClick={(event) => event.stopPropagation()}><button onClick={() => setSelected(null)}>×</button><h1 lang="ja">{selected.japanese}</h1><p lang="ja">{selected.reading}</p><strong>{selected.meaning}</strong>{(() => { const m = masteryFor(profile, selected) ?? { level: 0, seen: 0, correct: 0, streak: 0 }; return <div className="word-stats"><span>{masteryLabel(m.level)}</span><span>{m.seen ? Math.round(m.correct / m.seen * 100) : 0}% accuracy</span><span>{m.seen} seen</span></div> })()}</section></div>}
  </main>
}

function HistoryScreen({ sessions, chapters, onBack }: { sessions: SessionRecord[]; chapters: Chapter[]; onBack: () => void }) {
  return <main className="screen library-screen"><SubHeader title="Session History" onBack={onBack} /><section className="session-list">{sessions.length ? sessions.map((session) => <article key={session.id}><span>{session.jlptLevel ? `${session.jlptLevel} · ` : ''}{session.mode === 'focus' ? 'FOCUS' : session.mode === 'daily' ? 'DAILY' : session.mode === 'dojo' ? 'DOJO' : chapters.find((c) => c.id === session.chapterId)?.title ?? 'Chapter'}</span><strong>{session.score.toLocaleString()}</strong><b>{session.accuracy}%</b><small>{new Date(session.date).toLocaleDateString()}</small></article>) : <p className="empty-state">Complete a round to begin your training record.</p>}</section></main>
}

function AchievementsScreen({ player, onBack, onHistory }: { player: PlayerProgression; onBack: () => void; onHistory: () => void }) {
  const rank = rankForXp(player.xp)
  return <main className="screen library-screen"><SubHeader title="Training Record" onBack={onBack} />
    <section className="rank-card"><span>RANK {rank.level}</span><h1>{rank.title}</h1><p>{player.xp.toLocaleString()} total XP</p><i><em style={{ width: `${rank.percent}%` }} /></i><small>{rank.current} / {rank.needed} XP to next rank</small></section>
    <section className="record-stats"><div><strong>{player.streak}</strong><small>Day streak</small></div><div><strong>{player.totalCorrect}</strong><small>Correct</small></div><div><strong>{player.totalRounds}</strong><small>Rounds</small></div></section>
    <h2 className="crest-title">Training Crests</h2><section className="crest-grid">{ACHIEVEMENTS.map((item) => { const unlocked = player.achievements.includes(item.id); return <article className={unlocked ? 'is-unlocked' : ''} key={item.id}><b lang="ja">{unlocked ? item.japanese : '？'}</b><strong>{item.title}</strong><small>{item.description}</small></article> })}</section>
    <button className="history-link" onClick={onHistory}>VIEW SESSION HISTORY</button>
  </main>
}

function SettingsScreen({ level, onChangeLevel, onBack, onReset, onLicenses }: { level: JlptLevel; onChangeLevel: () => void; onBack: () => void; onReset: () => void; onLicenses: () => void }) {
  const [confirming, setConfirming] = useState(false)
  return <main className="screen library-screen"><SubHeader title="Settings" onBack={onBack} /><section className="settings-card"><h2>Japanese level</h2><p>Your current path uses {level} vocabulary. Changing level keeps your existing progress.</p><button className="level-change-button" onClick={onChangeLevel}>CHANGE JLPT LEVEL</button></section><section className="settings-card"><h2>Learning data</h2><p>Progress is stored only on this device.</p>{confirming ? <div className="reset-confirm"><p>Erase chapters, mastery, scores, and history?</p><button onClick={onReset}>YES, ERASE</button><button onClick={() => setConfirming(false)}>CANCEL</button></div> : <button className="danger-button" onClick={() => setConfirming(true)}>RESET ALL PROGRESS</button>}</section><section className="settings-card"><h2>About</h2><p>Kotodō is built on open Japanese dictionary data. See who made it possible and the licenses that apply.</p><button className="level-change-button" onClick={onLicenses}>ABOUT &amp; LICENSES</button></section></main>
}

const LICENSE_SOURCES = [
  { name: 'OpenJLPT', role: 'Assembled N5–N1 vocabulary dataset (revision c42fd9fa)', license: 'CC BY-SA 4.0', url: 'https://github.com/evanclan/OpenJLPT' },
  { name: 'JMdict / EDICT — Electronic Dictionary Research and Development Group', role: 'Vocabulary readings and English glosses', license: 'CC BY-SA 4.0', url: 'https://www.edrdg.org/' },
  { name: 'KANJIDIC2 — EDRDG', role: 'Kanji data used upstream', license: 'CC BY-SA 4.0', url: 'https://www.edrdg.org/wiki/KANJIDIC_Project.html' },
  { name: 'Jonathan Waller’s JLPT Resources', role: 'Community N5–N1 level assignments', license: 'CC BY', url: 'https://www.tanos.co.uk/jlpt/' },
  { name: 'Tatoeba', role: 'Example sentences used upstream', license: 'CC BY 2.0 FR', url: 'https://tatoeba.org' },
]

function LicensesScreen({ onBack }: { onBack: () => void }) {
  return <main className="screen library-screen licenses-screen"><SubHeader title="About & Licenses" onBack={onBack} />
    <section className="settings-card"><h2>Kotodō</h2><p>A Japanese vocabulary slash game. Story, artwork, and code © Andrias Taniwan. Progress is stored only on this device and nothing is sent anywhere.</p></section>
    <section className="settings-card"><h2>Vocabulary data</h2><p>The N5–N1 word decks are derived from open dictionary and community data. The JLPT does not publish official vocabulary lists, so the level assignments are widely used community approximations rather than test specifications.</p><p>The derived deck data is distributed under the <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">Creative Commons Attribution-ShareAlike 4.0</a> license, and any dataset derived from it must be shared under the same terms. The EDRDG files are used in conformance with the group’s <a href="https://www.edrdg.org/edrdg/licence.html" target="_blank" rel="noreferrer">licence</a>.</p>
      <ul className="license-list">{LICENSE_SOURCES.map((source) => <li key={source.name}><strong>{source.name}</strong><span>{source.role}</span><small>{source.license} · <a href={source.url} target="_blank" rel="noreferrer">{source.url.replace(/^https?:\/\//, '')}</a></small></li>)}</ul>
    </section>
  </main>
}

function ResultsScreen({ chapter, result, passed, earnedXp, newAchievements, player, storyCrest, campaignComplete, onJourney, onReplay, onReview }: { chapter: Chapter; result: RoundSummary; passed: boolean; earnedXp: number; newAchievements: string[]; player: PlayerProgression; storyCrest?: { kanji: string; title: string }; campaignComplete: boolean; onJourney: () => void; onReplay: () => void; onReview: () => void }) {
  const accuracy = result.attempted ? Math.round(result.correct / result.attempted * 100) : 0
  const review = uniqueWords(result.incorrect).slice(0, 4)
  const rank = rankForXp(player.xp)
  return <main className="screen results-screen"><GameLogo compact /><p className="eyebrow">{campaignComplete ? 'JOURNEY COMPLETE' : result.mode === 'daily' ? 'DAILY CHALLENGE COMPLETE' : result.mode === 'dojo' ? 'DOJO TRAINING COMPLETE' : result.mode === 'focus' ? 'FOCUS TRAINING' : passed ? `CHAPTER ${chapter.number} CLEARED` : `CHAPTER ${chapter.number} · KEEP TRAINING`}</p><h1 className="final-score">{result.score.toLocaleString()}</h1><p className="score-label">FINAL SCORE</p>
    <div className="stats"><div><small>Accuracy</small><strong>{accuracy}%</strong></div><div><small>Best Combo</small><strong>{result.bestCombo}</strong></div><div><small>Correct</small><strong>{result.correct}/{result.attempted}</strong></div></div>
    <section className="review"><h2>Review these words</h2>{review.length ? review.map((word) => <div className="review-row" key={wordKey(word)}><span>!</span><b lang="ja">{word.japanese}</b><small>{word.meaning}</small></div>) : <p className="perfect">Perfect round. Your path is sharp.</p>}</section>
    <section className="reward-card"><span><b>+{earnedXp} XP</b><small>RANK {rank.level} · {rank.title}</small></span><i><em style={{ width: `${rank.percent}%` }} /></i><strong><Icon name="flame" /> {player.streak} day streak</strong></section>
    {result.mode === 'chapter' && passed && storyCrest && <section className="achievement-toast story-crest"><b lang="ja">{storyCrest.kanji}</b><span><small>MASTER CREST EARNED</small><strong>{storyCrest.title}</strong></span></section>}
    {campaignComplete && <section className="campaign-finale"><b lang="ja">剣聖</b><span><small>THE GOLDEN DOJO RECOGNISES REN</small><strong>Sword Saint</strong><p>He reached the end of this journey without losing the joy that began it.</p></span></section>}
    {newAchievements.map((id) => { const crest = ACHIEVEMENTS.find((item) => item.id === id); return crest ? <section className="achievement-toast" key={id}><b lang="ja">{crest.japanese}</b><span><small>NEW CREST</small><strong>{crest.title}</strong></span></section> : null })}
    {(result.mode !== 'chapter' || !passed) && <section className="story-card"><span>REN · {result.mode === 'daily' ? 'DAILY CHALLENGE' : result.mode === 'dojo' ? 'DOJO MODE' : result.mode === 'focus' ? 'FOCUS TRAINING' : chapter.title.toUpperCase()}</span><p>{result.mode === 'daily' ? 'A little training each day keeps the blade bright.' : result.mode === 'dojo' ? 'The dojo sharpens speed, accuracy, and resolve.' : result.mode === 'focus' ? 'Weak points become strengths when we face them directly.' : 'Reach 70% accuracy to complete this chapter. We will try again.'}</p></section>}
    <div className="result-actions">{review.length > 0 && <button className="secondary-button" onClick={onReview}>REVIEW {review.length}</button>}<button className="primary-button" onClick={onJourney}>{campaignComplete ? 'RETURN TO THE JOURNEY' : 'CONTINUE'}</button>{result.mode !== 'daily' && <button className="text-button" onClick={onReplay}>{result.mode === 'focus' ? 'Replay focus training' : 'Replay chapter'}</button>}</div>
  </main>
}

function ReviewScreen({ words, onDone }: { words: VocabularyWord[]; onDone: () => void }) {
  const [index, setIndex] = useState(0); const [revealed, setRevealed] = useState(false); const word = words[index]
  const next = () => { if (!revealed) return setRevealed(true); if (index === words.length - 1) return onDone(); setIndex(index + 1); setRevealed(false) }
  return <main className="screen review-screen"><p className="eyebrow">WORD REVIEW</p><div className="review-progress"><i style={{ width: `${((index + 1) / words.length) * 100}%` }} /></div><p className="review-count">{index + 1} / {words.length}</p>
    <section className={`review-card-large ${revealed ? 'is-revealed' : ''}`} onClick={next}><small lang={revealed ? 'ja' : 'en'}>{revealed ? word.reading : 'Do you remember?'}</small><h1 lang="ja">{word.japanese}</h1><p>{revealed ? word.meaning : 'Tap to reveal'}</p></section>
    <PixelPortrait className="review-mascot" pose={revealed ? 1 : 0} /><button className="primary-button" onClick={next}>{revealed ? index === words.length - 1 ? 'FINISH' : 'NEXT WORD' : 'REVEAL'}</button>
  </main>
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('start'); const [sound, setSound] = useState(true)
  const [licensesReturn, setLicensesReturn] = useState<Screen>('start')
  const [jlptLevel, setJlptLevel] = useState<JlptLevel>(() => (readLocal('samuright-jlpt-level') as JlptLevel) || 'N5')
  const chapters = getChapters(jlptLevel); const vocabulary = JLPT_VOCABULARY[jlptLevel]
  const [chapter, setChapter] = useState(() => getChapters((readLocal('samuright-jlpt-level') as JlptLevel) || 'N5')[0]); const [result, setResult] = useState<RoundSummary | null>(null)
  const [selectedPart, setSelectedPart] = useState<ChapterPart | null>(null)
  const [progress, setProgress] = useState<Progress>(() => loadProgress((readLocal('samuright-jlpt-level') as JlptLevel) || 'N5')); const [reviewWords, setReviewWords] = useState<VocabularyWord[]>([])
  const [learning, setLearning] = useState<LearningProfile>(loadLearning); const [runMode, setRunMode] = useState<RunMode>('chapter')
  const [player, setPlayer] = useState<PlayerProgression>(loadPlayerProgression); const [earnedXp, setEarnedXp] = useState(0); const [newAchievements, setNewAchievements] = useState<string[]>([])
  const activeStory: Chapter = selectedPart ? { ...chapter, title: selectedPart.title, description: selectedPart.description, intro: selectedPart.intro, epilogue: selectedPart.epilogue, opponent: selectedPart.opponent, complete: selectedPart.complete, words: selectedPart.words } : chapter
  useEffect(() => { setMusicEnabled(sound) }, [sound])
  useEffect(() => { setMusicMood(musicMoodForScreen(screen)) }, [screen])
  useEffect(() => {
    const unlock = () => { void unlockMusic() }
    const visibility = () => setMusicPaused(document.hidden)
    window.addEventListener('pointerdown', unlock, { capture: true, passive: true })
    window.addEventListener('keydown', unlock, { capture: true })
    document.addEventListener('visibilitychange', visibility)
    return () => {
      window.removeEventListener('pointerdown', unlock, { capture: true })
      window.removeEventListener('keydown', unlock, { capture: true })
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])
  useEffect(() => { saveLocal(`samuright-progress-${jlptLevel.toLowerCase()}`, progress) }, [jlptLevel, progress])
  useEffect(() => { saveLocal('samuright-learning-v1', learning) }, [learning])
  useEffect(() => { saveLocal('samuright-player-v1', player) }, [player])
  useEffect(() => {
    const flushProgress = () => saveLocal(`samuright-progress-${jlptLevel.toLowerCase()}`, progress)
    window.addEventListener('pagehide', flushProgress)
    return () => window.removeEventListener('pagehide', flushProgress)
  }, [jlptLevel, progress])
  const applyLevel = (level: JlptLevel, destination: 'journey' | 'dojo') => {
    saveLocal('samuright-jlpt-level', level); setJlptLevel(level)
    const nextChapters = getChapters(level); setChapter(nextChapters[0]); setSelectedPart(null); setProgress(loadProgress(level)); setResult(null); setReviewWords([]); setScreen(destination)
  }
  const chooseLevel = (level: JlptLevel) => applyLevel(level, 'journey')
  const chooseDojoLevel = (level: JlptLevel) => applyLevel(level, 'dojo')
  const chooseChapter = (selected: Chapter) => {
    if (selected.number >= 2) setProgress((current) => ({ ...current, companionMet: true }))
    setRunMode('chapter'); setChapter(selected); setSelectedPart(null); setResult(null)
    setScreen('dialogue')
  }
  const choosePart = (selected: Chapter, part: ChapterPart) => {
    if (selected.number >= 2) setProgress((current) => ({ ...current, companionMet: true }))
    setRunMode('chapter'); setChapter(selected); setSelectedPart(part); setResult(null)
    setScreen('dialogue')
  }
  const startRound = () => setScreen('game')
  const startFocus = () => {
    const weak = vocabulary.filter((word) => { const mastery = masteryFor(learning, word); return mastery?.seen && mastery.level < 2 })
    if (!weak.length) return
    setRunMode('focus'); setSelectedPart(null); setReviewWords(weak); setResult(null); setScreen('game')
  }
  const startDaily = () => { setRunMode('daily'); setSelectedPart(null); setReviewWords(dailyDeck(vocabulary, jlptLevel)); setResult(null); setScreen('game') }
  const startDojo = () => { setRunMode('dojo'); setSelectedPart(null); setReviewWords(vocabulary); setResult(null); setScreen('game') }
  const complete = useCallback((summary: RoundSummary) => {
    const accuracy = summary.attempted ? Math.round(summary.correct / summary.attempted * 100) : 0
    const session: SessionRecord = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, chapterId: chapter.id, score: summary.score, accuracy, date: Date.now(), mode: summary.mode, jlptLevel }
    setLearning((current) => { const updated = updateMastery(current, summary.outcomes); return { ...updated, sessions: [session, ...updated.sessions].slice(0, 30) } })
    setPlayer((current) => { const reward = rewardRound(current, summary); setEarnedXp(reward.earnedXp); setNewAchievements(reward.newlyUnlocked); return reward.progression })
    setResult(summary); setReviewWords(uniqueWords(summary.incorrect))
    if (summary.mode === 'chapter') setProgress((current) => {
      const passed = accuracy >= 70
      const scoreKey = selectedPart?.id ?? chapter.id
      const completedParts = passed && selectedPart && !current.completedParts.includes(selectedPart.id) ? [...current.completedParts, selectedPart.id] : current.completedParts
      const finishedChapter = !selectedPart || selectedPart.number === chapter.parts?.length
      const completed = passed && finishedChapter && !current.completed.includes(chapter.id) ? [...current.completed, chapter.id] : current.completed
      const unlocked = passed && finishedChapter ? Math.max(current.unlocked, Math.min(chapters.length, chapter.number + 1)) : current.unlocked
      return { ...current, unlocked, completed, completedParts, bestScores: { ...current.bestScores, [scoreKey]: Math.max(current.bestScores[scoreKey] ?? 0, summary.score) } }
    })
    setScreen(summary.mode === 'chapter' && accuracy >= 70 ? 'epilogue' : 'results')
  }, [chapter, chapters.length, jlptLevel, selectedPart])
  const resetAll = () => { setProgress(defaultProgress); setLearning(emptyProfile()); setPlayer(emptyProgression()); setResult(null); setReviewWords([]); setSelectedPart(null); removeLocal('samuright-progress'); JLPT_LEVELS.forEach((level) => removeLocal(`samuright-progress-${level.toLowerCase()}`)); removeLocal('samuright-learning-v1'); removeLocal('samuright-player-v1'); removeLocal('samuright-jlpt-level'); setJlptLevel('N5'); setChapter(getChapters('N5')[0]); setScreen('start') }
  if (screen === 'start') return <StartScreen sound={sound} setSound={setSound} onStory={() => setScreen('level')} onDojo={() => setScreen('dojo')} onAbout={() => { setLicensesReturn('start'); setScreen('licenses') }} />
  if (screen === 'level') return <LevelScreen selected={jlptLevel} onSelect={chooseLevel} onBack={() => setScreen('start')} />
  if (screen === 'dojo') return <DojoScreen level={jlptLevel} onLevelChange={chooseDojoLevel} onStart={startDojo} onBack={() => setScreen('start')} />
  if (screen === 'journey') return <JourneyScreen progress={progress} profile={learning} player={player} level={jlptLevel} chapters={chapters} words={vocabulary} onChapter={chooseChapter} onPart={choosePart} onFocus={startFocus} onDaily={startDaily} onOpen={setScreen} onBack={() => setScreen('start')} />
  if (screen === 'dialogue') return <DialogueScreen chapter={activeStory} lines={activeStory.intro} onContinue={startRound} onBack={() => { setSelectedPart(null); setScreen('journey') }} />
  if (screen === 'epilogue') return <DialogueScreen chapter={activeStory} lines={activeStory.epilogue} phase="EPILOGUE" onContinue={() => setScreen('results')} />
  if (screen === 'results' && result) return <ResultsScreen chapter={activeStory} result={result} passed={result.mode !== 'chapter' || (result.attempted ? result.correct / result.attempted >= .7 : false)} earnedXp={earnedXp} newAchievements={newAchievements} player={player} storyCrest={selectedPart?.number === chapter.parts?.length ? storyCrests[chapter.number] : undefined} campaignComplete={result.mode === 'chapter' && chapter.number === chapters.length && selectedPart?.number === chapter.parts?.length && (result.attempted ? result.correct / result.attempted >= .7 : false)} onJourney={() => { setSelectedPart(null); setScreen('journey') }} onReplay={() => runMode === 'focus' ? startFocus() : runMode === 'daily' ? startDaily() : runMode === 'dojo' ? startDojo() : setScreen('dialogue')} onReview={() => setScreen('review')} />
  if (screen === 'review' && reviewWords.length) return <ReviewScreen words={reviewWords} onDone={() => setScreen('results')} />
  if (screen === 'wordbook') return <WordbookScreen profile={learning} words={vocabulary} level={jlptLevel} onBack={() => setScreen('journey')} />
  if (screen === 'history') return <HistoryScreen sessions={learning.sessions} chapters={chapters} onBack={() => setScreen('journey')} />
  if (screen === 'achievements') return <AchievementsScreen player={player} onBack={() => setScreen('journey')} onHistory={() => setScreen('history')} />
  if (screen === 'settings') return <SettingsScreen level={jlptLevel} onChangeLevel={() => setScreen('level')} onBack={() => setScreen('journey')} onReset={resetAll} onLicenses={() => { setLicensesReturn('settings'); setScreen('licenses') }} />
  if (screen === 'licenses') return <LicensesScreen onBack={() => setScreen(licensesReturn)} />
  return <GameScreen sound={sound} chapter={activeStory} words={runMode === 'chapter' ? activeStory.words : reviewWords} profile={learning} runMode={runMode} companionMet={progress.companionMet} availableCrests={unlockedCrests(progress.completedParts)} onComplete={complete} onLeave={() => { setSelectedPart(null); setScreen(runMode === 'dojo' ? 'dojo' : 'journey') }} />
}
