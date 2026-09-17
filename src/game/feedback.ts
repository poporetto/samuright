import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'
import { getAudioContext, resumeAudioContext } from './audio'
import { isNativeApp } from './native'
import { duckMusic } from './music'

type Cue = 'slash' | 'correct' | 'incorrect' | 'missed'

function tone(ctx: AudioContext, frequency: number, start: number, duration: number, volume: number, type: OscillatorType = 'sine', endFrequency?: number) {
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, start)
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration)
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  oscillator.connect(gain).connect(ctx.destination)
  oscillator.start(start)
  oscillator.stop(start + duration)
}

function noise(ctx: AudioContext, start: number, duration: number, volume: number) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  source.buffer = buffer
  filter.type = 'highpass'; filter.frequency.value = 850
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  source.connect(filter).connect(gain).connect(ctx.destination)
  source.start(start); source.stop(start + duration)
}

export function playCue(cue: Cue, enabled: boolean) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return
  if (ctx.state === 'suspended') void resumeAudioContext()
  duckMusic(cue === 'slash' ? .72 : cue === 'correct' ? .52 : .6, cue === 'slash' ? .16 : .28)
  const now = ctx.currentTime
  if (cue === 'slash') {
    noise(ctx, now, 0.11, 0.09)
    tone(ctx, 1150, now, 0.09, 0.035, 'sawtooth', 260)
  } else if (cue === 'correct') {
    tone(ctx, 520, now, 0.09, 0.055, 'sine')
    tone(ctx, 780, now + 0.07, 0.13, 0.05, 'sine')
  } else if (cue === 'incorrect') {
    tone(ctx, 210, now, 0.15, 0.055, 'square', 125)
  } else {
    tone(ctx, 240, now, 0.11, 0.045, 'triangle', 160)
    tone(ctx, 150, now + 0.08, 0.16, 0.04, 'triangle')
  }
}

export type HapticCue = 'correct' | 'incorrect' | 'missed' | 'ability'

const vibrationPatterns: Record<HapticCue, number | number[]> = { correct: 22, incorrect: [32, 28, 45], missed: [18, 35, 18], ability: [12, 22, 16] }

/** iOS has no vibration patterns, so each cue maps to a Taptic feedback type. */
export function haptic(cue: HapticCue) {
  if (isNativeApp) {
    const feedback = cue === 'correct' ? Haptics.notification({ type: NotificationType.Success })
      : cue === 'incorrect' ? Haptics.notification({ type: NotificationType.Error })
        : cue === 'missed' ? Haptics.notification({ type: NotificationType.Warning })
          : Haptics.impact({ style: ImpactStyle.Medium })
    feedback.catch(() => { /* Haptics are unavailable on this device. */ })
    return
  }
  if ('vibrate' in navigator) navigator.vibrate(vibrationPatterns[cue])
}
