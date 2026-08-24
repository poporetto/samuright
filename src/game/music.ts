import { getAudioContext, getAudioContextState, resumeAudioContext } from './audio'

export type MusicMood = 'menu' | 'journey' | 'battle' | 'victory'

type ScoreGraph = {
  bus: GainNode
  timer: number
  token: number
}

const stepPatterns: Record<MusicMood, Array<number | null>> = {
  menu: [74, null, 72, null, 69, null, 67, null, 69, null, 72, null, 65, null, 67, null, 74, null, 72, null, 69, null, 67, null, 65, null, 67, null, 62, null, null, null],
  journey: [69, null, 72, 74, null, 72, 69, null, 67, 69, null, 65, 67, null, 69, null, 74, 76, null, 74, 72, null, 69, 67, 65, null, 67, 69, null, 62, null, null],
  battle: [62, 65, 67, 69, 67, 65, 62, 67, 69, 72, 69, 67, 65, 67, 69, 74, 74, 72, 69, 67, 69, 72, 74, 76, 74, 69, 67, 65, 67, 69, 62, null],
  victory: [69, null, 72, null, 74, null, 76, null, 74, null, 72, null, 69, null, 67, null, 65, null, 67, null, 69, null, 72, null, 69, null, 67, null, 62, null, null, null],
}

const chordRoots: Record<MusicMood, number[]> = {
  menu: [50, 46, 48, 45],
  journey: [50, 53, 48, 45],
  battle: [50, 48, 46, 45],
  victory: [53, 48, 50, 45],
}

const tempos: Record<MusicMood, number> = { menu: 78, journey: 88, battle: 116, victory: 74 }
const frequencies = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

let enabled = true
let unlocked = false
let paused = false
let mood: MusicMood = 'menu'
let graph: ScoreGraph | null = null
let scoreToken = 0
let nextStepTime = 0
let step = 0

function publishMusicStatus() {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.musicMood = mood
  document.documentElement.dataset.musicState = !enabled ? 'muted' : paused ? 'paused' : graph ? 'playing' : unlocked ? 'ready' : 'locked'
}

function connectWithSpace(ctx: AudioContext, bus: GainNode) {
  const dry = ctx.createGain()
  const reverb = ctx.createConvolver()
  const wet = ctx.createGain()
  const space = ctx.createGain()
  const impulse = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * 1.7), ctx.sampleRate)
  for (let channel = 0; channel < impulse.numberOfChannels; channel++) {
    const data = impulse.getChannelData(channel)
    for (let index = 0; index < data.length; index++) {
      data[index] = (Math.random() * 2 - 1) * (1 - index / data.length) ** 2.7
    }
  }
  reverb.buffer = impulse
  dry.gain.value = .92
  wet.gain.value = .17
  dry.connect(bus)
  reverb.connect(wet).connect(bus)
  space.connect(dry)
  space.connect(reverb)
  return { dry, space }
}

function envelope(gain: AudioParam, start: number, attack: number, hold: number, release: number, peak: number) {
  gain.setValueAtTime(.0001, start)
  gain.exponentialRampToValueAtTime(Math.max(.0001, peak), start + attack)
  gain.setValueAtTime(Math.max(.0001, peak * .82), start + attack + hold)
  gain.exponentialRampToValueAtTime(.0001, start + attack + hold + release)
}

function koto(ctx: AudioContext, output: AudioNode, frequency: number, start: number, volume = .07) {
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  filter.type = 'lowpass'; filter.frequency.setValueAtTime(4200, start); filter.frequency.exponentialRampToValueAtTime(900, start + .7)
  envelope(gain.gain, start, .008, .08, .66, volume)
  for (const [ratio, level] of [[1, 1], [2, .23], [3, .1]] as const) {
    const oscillator = ctx.createOscillator()
    const harmonicGain = ctx.createGain()
    oscillator.type = ratio === 1 ? 'triangle' : 'sine'
    oscillator.frequency.setValueAtTime(frequency * ratio, start)
    oscillator.frequency.exponentialRampToValueAtTime(frequency * ratio * .997, start + .7)
    harmonicGain.gain.value = level
    oscillator.connect(harmonicGain).connect(filter)
    oscillator.start(start); oscillator.stop(start + .76)
  }
  filter.connect(gain).connect(output)
}

function flute(ctx: AudioContext, output: AudioNode, frequency: number, start: number, duration: number, volume = .045) {
  const oscillator = ctx.createOscillator()
  const overtone = ctx.createOscillator()
  const overtoneGain = ctx.createGain()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  const vibrato = ctx.createOscillator()
  const vibratoDepth = ctx.createGain()
  oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(frequency, start)
  overtone.type = 'triangle'; overtone.frequency.setValueAtTime(frequency * 2, start); overtoneGain.gain.value = .12
  vibrato.frequency.value = 5.1; vibratoDepth.gain.value = frequency * .008
  vibrato.connect(vibratoDepth).connect(oscillator.frequency)
  filter.type = 'lowpass'; filter.frequency.value = 2800
  envelope(gain.gain, start, .13, Math.max(.04, duration - .33), .2, volume)
  oscillator.connect(filter); overtone.connect(overtoneGain).connect(filter); filter.connect(gain).connect(output)
  oscillator.start(start); overtone.start(start); vibrato.start(start)
  oscillator.stop(start + duration); overtone.stop(start + duration); vibrato.stop(start + duration)
}

function strings(ctx: AudioContext, output: AudioNode, notes: number[], start: number, duration: number, volume: number) {
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  filter.type = 'lowpass'; filter.frequency.value = 1150
  envelope(gain.gain, start, .4, Math.max(.1, duration - .95), .55, volume)
  notes.forEach((note, index) => {
    const oscillator = ctx.createOscillator()
    const voice = ctx.createGain()
    oscillator.type = index % 2 ? 'triangle' : 'sawtooth'
    oscillator.frequency.value = frequencies(note)
    oscillator.detune.value = index % 2 ? 4 : -4
    voice.gain.value = index === 0 ? .55 : .32
    oscillator.connect(voice).connect(filter)
    oscillator.start(start); oscillator.stop(start + duration)
  })
  filter.connect(gain).connect(output)
}

function taiko(ctx: AudioContext, output: AudioNode, start: number, accent = false) {
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = 'sine'
  oscillator.frequency.setValueAtTime(accent ? 130 : 105, start)
  oscillator.frequency.exponentialRampToValueAtTime(accent ? 44 : 52, start + .32)
  envelope(gain.gain, start, .004, .035, accent ? .52 : .32, accent ? .13 : .075)
  oscillator.connect(gain).connect(output)
  oscillator.start(start); oscillator.stop(start + (accent ? .58 : .38))
}

function bell(ctx: AudioContext, output: AudioNode, frequency: number, start: number) {
  for (const [ratio, level, length] of [[1, .038, 1.9], [2.01, .015, 1.25], [3.94, .008, .8]] as const) {
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = 'sine'; oscillator.frequency.value = frequency * ratio
    envelope(gain.gain, start, .005, .04, length, level)
    oscillator.connect(gain).connect(output)
    oscillator.start(start); oscillator.stop(start + length + .08)
  }
}

function scheduleStep(ctx: AudioContext, dry: AudioNode, space: AudioNode, at: number, position: number) {
  const pattern = stepPatterns[mood]
  const note = pattern[position % pattern.length]
  const root = chordRoots[mood][Math.floor(position / 8) % 4]
  const stepDuration = 60 / tempos[mood] / 2

  if (position % 8 === 0) {
    const chord = mood === 'victory' ? [root, root + 5, root + 9, root + 12] : [root, root + 5, root + 10, root + 12]
    strings(ctx, dry, chord, at, stepDuration * 8.4, mood === 'battle' ? .032 : .045)
  }

  if (note !== null) {
    if (mood === 'battle') koto(ctx, dry, frequencies(note - 12), at, position % 4 === 0 ? .075 : .052)
    else if (position % 4 === 0 || mood === 'journey') koto(ctx, dry, frequencies(note), at, .052)
  }

  if (mood === 'menu' && note !== null && position % 8 === 0) flute(ctx, space, frequencies(note), at + .04, stepDuration * 3.5, .036)
  if (mood === 'journey' && note !== null && position % 8 === 4) flute(ctx, space, frequencies(note + 12), at, stepDuration * 3.2, .039)
  if (mood === 'battle') {
    if (position % 4 === 0) taiko(ctx, dry, at, position % 8 === 0)
    if (position % 8 === 6 && note !== null) flute(ctx, space, frequencies(note + 12), at, stepDuration * 1.8, .03)
  }
  if (mood === 'victory') {
    if (position % 8 === 0 && note !== null) flute(ctx, space, frequencies(note), at, stepDuration * 5.2, .04)
    if (position === 0 || position === 16) bell(ctx, space, frequencies(position === 0 ? 74 : 69), at)
  }
}

function startScore() {
  if (!enabled || !unlocked || paused || graph) return
  const ctx = getAudioContext()
  if (!ctx || ctx.state !== 'running') return
  const bus = ctx.createGain()
  const compressor = ctx.createDynamicsCompressor()
  const { dry, space } = connectWithSpace(ctx, bus)
  compressor.threshold.value = -22; compressor.knee.value = 18; compressor.ratio.value = 3; compressor.attack.value = .02; compressor.release.value = .4
  bus.gain.setValueAtTime(.0001, ctx.currentTime)
  bus.gain.exponentialRampToValueAtTime(mood === 'battle' ? .34 : .29, ctx.currentTime + .8)
  bus.connect(compressor).connect(ctx.destination)
  scoreToken++
  const token = scoreToken
  step = 0
  nextStepTime = ctx.currentTime + .08
  const schedule = () => {
    if (!graph || graph.token !== token || ctx.state !== 'running') return
    const stepDuration = 60 / tempos[mood] / 2
    while (nextStepTime < ctx.currentTime + .32) {
      scheduleStep(ctx, dry, space, nextStepTime, step)
      nextStepTime += stepDuration
      step = (step + 1) % 32
    }
  }
  const timer = window.setInterval(schedule, 90)
  graph = { bus, timer, token }
  publishMusicStatus()
  schedule()
}

function stopScore(fade = .35) {
  if (!graph) return
  const active = graph
  graph = null
  publishMusicStatus()
  window.clearInterval(active.timer)
  const ctx = getAudioContext()
  if (!ctx) return
  active.bus.gain.cancelScheduledValues(ctx.currentTime)
  active.bus.gain.setValueAtTime(Math.max(.0001, active.bus.gain.value), ctx.currentTime)
  active.bus.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + fade)
  window.setTimeout(() => active.bus.disconnect(), (fade + .65) * 1000)
}

function restartScore() {
  stopScore(.24)
  startScore()
}

export async function unlockMusic() {
  try {
    const ctx = await resumeAudioContext()
    unlocked = ctx?.state === 'running'
    startScore()
    publishMusicStatus()
  } catch {
    // The next player gesture gets another chance to unlock browser audio.
  }
}

export function setMusicEnabled(value: boolean) {
  enabled = value
  if (enabled) startScore()
  else stopScore(.12)
  publishMusicStatus()
}

export function setMusicMood(value: MusicMood) {
  if (mood === value) return
  mood = value
  if (unlocked && enabled && !paused) restartScore()
  publishMusicStatus()
}

export function setMusicPaused(value: boolean) {
  paused = value
  if (paused) stopScore(.2)
  else startScore()
  publishMusicStatus()
}

export function duckMusic(depth = .58, duration = .24) {
  const ctx = getAudioContext()
  if (!ctx || !graph) return
  const normal = mood === 'battle' ? .34 : .29
  const gain = graph.bus.gain
  gain.cancelScheduledValues(ctx.currentTime)
  gain.setValueAtTime(Math.max(.0001, gain.value), ctx.currentTime)
  gain.exponentialRampToValueAtTime(Math.max(.0001, normal * depth), ctx.currentTime + .025)
  gain.exponentialRampToValueAtTime(normal, ctx.currentTime + duration)
}

export function getMusicStatus() {
  return {
    enabled,
    unlocked,
    paused,
    mood,
    running: graph !== null,
    contextState: getAudioContextState(),
  }
}
