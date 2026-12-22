import type { Cue } from './game'
const notes: Record<Cue, [number, number, number]> = {
  shot: [145, 31, 0.12],
  hit: [940, 270, 0.08],
  hurt: [164, 55, 0.24],
  reload: [520, 144, 0.18],
  step: [84, 42, 0.087],
  toxic: [275, 1060, 0.76],
  punch: [176, 76, 0.36],
  scan: [550, 1160, 0.32],
  open: [370, 740, 0.67],
  pickup: [647, 977, 0.17],
  pop: [1240, 300, 0.16],
  gas: [330, 60, 0.68],
  swap: [740, 250, 0.085],
}
export class AudioBus {
  context?: AudioContext
  fx = 0.55
  music = 0.26
  private track?: GainNode
  start() {
    window.speechSynthesis?.getVoices()
    const ctx = (this.context ??= new AudioContext())
    void ctx.resume()
    if (this.track) return
    this.track = ctx.createGain()
    this.track.gain.value = this.music * 0.068
    this.track.connect(ctx.destination)
    for (const hz of [55, 82.4, 110.4, 164.8]) {
      const osc = ctx.createOscillator()
      osc.frequency.value = hz
      osc.connect(this.track)
      osc.start()
    }
    const pulse = ctx.createOscillator(),
      level = ctx.createGain()
    pulse.frequency.value = 0.34
    level.gain.value = this.music * 0.039
    pulse.connect(level).connect(this.track.gain)
    pulse.start()
  }
  stop() {
    if (this.context) void this.context.close()
    window.speechSynthesis?.cancel()
    this.context = undefined
    this.track = undefined
  }
  play(cue: Cue) {
    const ctx = this.context
    if (!ctx || !this.fx) return
    if (cue === 'scan') {
      const voice = window.speechSynthesis
        ?.getVoices()
        .find((v) => v.localService && v.lang.startsWith('es'))
      if (voice) {
        const msg = new SpeechSynthesisUtterance('Asistencia registrada')
        msg.voice = voice
        msg.lang = voice.lang
        msg.volume = this.fx
        window.speechSynthesis.speak(msg)
      }
    }
    const [from, to, duration] = notes[cue],
      t = ctx.currentTime
    const osc = ctx.createOscillator(),
      amp = ctx.createGain()
    osc.type = cue === 'shot' ? 'sawtooth' : 'triangle'
    osc.frequency.setValueAtTime(from, t)
    osc.frequency.exponentialRampToValueAtTime(to, t + duration)
    amp.gain.setValueAtTime(this.fx * (cue === 'step' ? 0.1 : 0.31), t)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.connect(amp).connect(ctx.destination)
    osc.start()
    osc.stop(t + duration)
    if (['shot', 'gas', 'reload', 'hit'].includes(cue)) {
      const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate)
      const data = buf.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const noise = ctx.createBufferSource()
      noise.buffer = buf
      noise.connect(amp)
      noise.start()
    }
  }
}
