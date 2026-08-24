let context: AudioContext | null = null

export function getAudioContext() {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return null
  context ??= new AudioCtx()
  return context
}

export async function resumeAudioContext() {
  const ctx = getAudioContext()
  if (!ctx) return null
  if (ctx.state === 'suspended') await ctx.resume()
  return ctx
}

export function getAudioContextState() {
  return context?.state ?? 'unavailable'
}
