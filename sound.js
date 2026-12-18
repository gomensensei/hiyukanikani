// Camera, UI and dinosaur cues, plus the original seven spoken takes.
// Only create the audio context after a gesture.  Playback never gates scoring.
(() => {
  'use strict'
  const spriteURL = new URL('audio/voice.js', document.currentScript?.src || document.baseURI)
  const clips = {
    intro: [0, 4.87], fukui: [0, 1.08], kani: [1.16, .78], kyoryu: [2.05, .74],
    hai: [2.9, .42], hiyuka: [3.36, 1.51],
    call1: [2.9, 1.97], call2: [5.02, 2.60], call3: [7.75, 2.40], call4: [10.35, 2.47]
  }
  const db = value => Math.pow(10, value / 20)
  let ctx, master, ui, fx, speech, noise, muted = false
  let sample, loading, decoding, currentVoice, request = 0, lastTake = 0
  const active = new Set()

  function load() {
    if (window.HIYU_VOICE_MP3) return Promise.resolve(window.HIYU_VOICE_MP3)
    if (!loading) loading = new Promise(resolve => {
      const script = document.createElement('script')
      script.onload = script.onerror = () => {
        loading = null
        script.remove()
        resolve(window.HIYU_VOICE_MP3)
      }
      script.src = spriteURL.href
      document.head.append(script)
    })
    return loading
  }

  function prepare() {
    if (sample) return Promise.resolve(sample)
    if (!decoding) decoding = load().then(data => {
      if (!data) return
      const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0))
      return new Promise((resolve, reject) => ctx.decodeAudioData(bytes.buffer, resolve, reject))
    }).then(buffer => (sample = buffer)).catch(() => null).finally(() => { decoding = null })
    return decoding
  }
  load() // local script transport permits opening index.html on disk

  function gain(output, level) {
    const node = ctx.createGain()
    node.gain.value = level
    node.connect(output)
    return node
  }
  function unlock() {
    if (muted) return false
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext
        if (!AC) return false
        ctx = new AC({latencyHint: 'interactive'})
        const limiter = ctx.createDynamicsCompressor()
        limiter.threshold.value = -6
        limiter.knee.value = 4
        limiter.ratio.value = 12
        limiter.attack.value = .002
        limiter.release.value = .11
        limiter.connect(ctx.destination)
        master = gain(limiter, db(-1.5))
        speech = gain(master, db(1))
        fx = gain(master, db(-2))
        ui = gain(master, db(-5))
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
        const data = noise.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
        const silent = ctx.createBufferSource()
        silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
        silent.connect(master)
        silent.start()
        prepare()
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
      return true
    } catch { return false }
  }
  function set(node, level, time = .012) {
    const t = ctx.currentTime
    node.gain.cancelScheduledValues(t)
    node.gain.setTargetAtTime(level, t, time)
  }
  function duck(key, seconds) {
    set(fx, db(seconds ? -8 : -2), seconds ? .014 : .105)
    set(ui, db(seconds ? -10 : -5), seconds ? .014 : .105)
    window.dispatchEvent(new CustomEvent('hiyu:voice', {detail: {key, seconds}}))
  }
  function stopVoice() {
    request++
    if (!currentVoice) return
    const {node, volume, key} = currentVoice
    currentVoice = null
    set(volume, 0, .005)
    node.stop(ctx.currentTime + .026)
    duck(key, 0)
  }
  function voice(key) {
    if (!ctx || muted) return 0
    if (key === 'call') {
      // Rotate the four original interpretations without consecutive repeats.
      lastTake = lastTake ? 1 + ((lastTake + Math.floor(Math.random() * 3)) % 4)
                          : 1 + Math.floor(Math.random() * 4)
      key += lastTake
    }
    if (!Object.prototype.hasOwnProperty.call(clips, key)) return 0
    stopVoice()
    const ticket = request
    const [start, seconds] = clips[key]
    function speak(buffer) {
      if (ticket !== request || !buffer || muted) return
      const node = ctx.createBufferSource()
      const volume = gain(speech, 1)
      node.buffer = buffer
      node.connect(volume)
      currentVoice = {node, volume, key}
      node.onended = () => {
        volume.disconnect()
        if (currentVoice?.node === node) {
          currentVoice = null
          duck(key, 0)
        }
      }
      node.start(ctx.currentTime, start, seconds)
      duck(key, seconds)
    }
    if (sample) speak(sample)
    else prepare().then(speak)
    return seconds
  }
  function mute(value) {
    muted = Boolean(value)
    if (!ctx) return
    set(master, muted ? 0 : db(-1.5), .004)
    if (muted) {
      stopVoice()
      for (const node of active) node.stop(ctx.currentTime + .02)
    }
  }

  // A single trigger can mix several short components. Schedule them on the
  // audio clock so the lens, mirror and second curtain remain tightly aligned.
  function play(key) {
    if (!ctx || muted || active.size > 110) return 0
    const t = ctx.currentTime
    const output = ['tap', 'focus', 'swipe', 'tick'].includes(key) ? ui : fx
    const jitter = .97 + Math.random() * .06
    let duration = 0
    function component(source, end, dt, length, level, attack, hold = 0) {
      const at = t + dt
      const envelope = gain(output, 0)
      envelope.gain.setValueAtTime(0, at)
      envelope.gain.linearRampToValueAtTime(level, at + attack)
      if (hold) envelope.gain.setValueAtTime(level * .85, at + attack + hold)
      envelope.gain.exponentialRampToValueAtTime(.00005, at + length)
      end.connect(envelope)
      active.add(source)
      source.onended = () => {
        active.delete(source)
        envelope.disconnect()
      }
      source.start(at)
      source.stop(at + length + .002)
      duration = Math.max(duration, dt + length)
    }
    function tone(dt, from, to, length, level, type = 'sine', attack = .003, hold = 0) {
      const node = ctx.createOscillator()
      node.type = type
      node.frequency.setValueAtTime(from, t + dt)
      node.frequency.exponentialRampToValueAtTime(to, t + dt + length * .78)
      component(node, node, dt, length, level, attack, hold)
    }
    function rush(dt, from, to, length, level, attack = .002, q = .9, hold = 0) {
      const node = ctx.createBufferSource()
      node.buffer = noise
      node.loop = true
      node.playbackRate.value = .88 + Math.random() * .24
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.Q.value = q
      filter.frequency.setValueAtTime(from, t + dt)
      filter.frequency.exponentialRampToValueAtTime(to, t + dt + length * .8)
      node.connect(filter)
      component(node, filter, dt, length, level, attack, hold)
    }
    function bell(dt, hz, level = .18, length = .42) {
      tone(dt, hz, hz, length, level, 'sine', .004)
      tone(dt, hz * 2.012, hz * 2, length * .53, level * .28)
      tone(dt, hz * 3.97, hz * 3.97, length * .23, level * .095)
    }
    function sparkle(dt, notes, step, level = .16) {
      notes.forEach((hz, i) => bell(dt + step * i, hz, level, i === notes.length - 1 ? .65 : .37))
    }
    function stomp(dt, level) {
      tone(dt, 180 * jitter, 40, .44, level * .63, 'sine', .005)
      tone(dt + .018, 95, 48, .58, level * .36, 'triangle', .02)
      rush(dt, 890, 95, .26, level * .37)
      rush(dt + .03, 290, 92, .57, level * .47, .024)
    }
    switch (key) {
      case 'tap':
        tone(0, 710 * jitter, 1220, .1, .25)
        rush(0, 2400, 1200, .045, .11)
        break
      case 'tick':
        tone(0, 980 * jitter, 700, .064, .19, 'triangle')
        rush(0, 2600, 1900, .036, .12)
        break
      case 'focus':
        tone(0, 1396, 1396, .049, .14, 'sine', .004, .018)
        tone(.057, 1760, 1760, .072, .145, 'sine', .004, .02)
        break
      case 'shutter':
        // A spring catches, then the shutter curtains run in quick succession.
        rush(0, 3900, 1100, .062, .6, .0007)
        tone(0, 1680 * jitter, 400, .04, .21, 'triangle', .001)
        tone(.006, 470, 133, .107, .4, 'triangle', .001)
        rush(.009, 1300, 310, .115, .5, .0015, .57, .013)
        rush(.052, 870, 3700, .13, .26, .033, 2)
        rush(.092, 3900, 610, .11, .59, .001, .75, .011)
        tone(.093, 930 * jitter, 153, .06, .27, 'triangle', .001)
        tone(.094, 2350 * jitter, 2080, .096, .075, 'sine', .001)
        rush(.114, 2450, 980, .18, .32, .004, 1.1, .016)
        tone(.116, 260, 110, .145, .18)
        rush(.166, 1520, 1180, .072, .15)
        break
      case 'good':
        sparkle(.074, [784, 1046.5], .085, .21)
        break
      case 'perfect':
        sparkle(.073, [784, 1046.5, 1318.5, 1568], .064, .21)
        bell(.274, 1046.5, .12, .51)
        break
      case 'miss':
        tone(.095, 540, 431, .18, .21, 'triangle', .007, .042)
        tone(.223, 392, 268, .28, .18, 'triangle', .006, .05)
        break
      case 'stamp':
        rush(0, 880, 330, .13, .47, .002, .68, .006)
        tone(.001, 390 * jitter, 114, .16, .39, 'triangle', .002)
        tone(.069, 620 * jitter, 1090, .1, .13)
        break
      case 'step':
        stomp(0, .86)
        break
      case 'roar': {
        // A growl and a higher answering squeak. A subharmonic vibrato adds rasp.
        for (const [pitch, hz] of [[1, 585], [.51, 1260]]) {
          const node = ctx.createOscillator()
          node.type = 'sawtooth'
          node.frequency.setValueAtTime(82 * pitch, t)
          node.frequency.exponentialRampToValueAtTime(290 * pitch * jitter, t + .128)
          node.frequency.exponentialRampToValueAtTime(216 * pitch, t + .27)
          node.frequency.exponentialRampToValueAtTime(244 * pitch, t + .36)
          node.frequency.exponentialRampToValueAtTime(60 * pitch, t + .61)
          const mod = ctx.createOscillator()
          mod.frequency.setValueAtTime(35 * jitter, t)
          mod.frequency.linearRampToValueAtTime(22, t + .65)
          mod.connect(gain(node.frequency, 23 * pitch))
          mod.start(t)
          mod.stop(t + .83)
          const filter = ctx.createBiquadFilter()
          filter.type = 'bandpass'
          filter.frequency.setValueAtTime(hz * .63, t)
          filter.frequency.exponentialRampToValueAtTime(hz * 1.25, t + .14)
          filter.frequency.exponentialRampToValueAtTime(hz * .37, t + .6)
          filter.Q.value = 1.5
          node.connect(filter)
          component(node, filter, 0, .82, .34, .094, .34)
        }
        rush(.01, 1560, 290, .83, .19, .105, 1.04, .31)
        rush(.078, 410, 126, .73, .47, .05, .65, .26)
        rush(.368, 1100, 380, .53, .31, .099, .96)
        tone(.086, 140, 52, .67, .19, 'triangle', .042, .2)
        break
      }
      case 'transform':
        rush(0, 310, 4360, .92, .3, .42, 1.3)
        sparkle(.014, [392, 523.25, 659.25, 784, 1046.5, 1318.5, 1568, 2093], .067)
        stomp(.59, .68)
        bell(.61, 784, .18, .75)
        bell(.61, 1046.5, .18, .84)
        break
      case 'bonus':
        sparkle(0, [523.25, 659.25, 784, 1046.5, 1568], .092, .19)
        tone(.37, 261.63, 261.63, .53, .21, 'triangle', .012)
        break
      case 'results':
        sparkle(0, [523.25, 659.25, 784], .102, .2)
        sparkle(.412, [659.25, 784, 1046.5], .097, .2)
        bell(.61, 1318.5, .12, .68)
        tone(.61, 523.25, 523.25, .68, .14, 'triangle', .01, .1)
        break
      case 'rare':
        sparkle(0, [1046.5, 1318.5, 1568, 2093, 2637, 3136], .048, .13)
        sparkle(.24, [784, 1046.5, 1568], .083, .15)
        break
      case 'swipe':
        rush(0, 630, 3490, .22, .19, .074)
        rush(.026, 1430, 630, .2, .115, .04)
        break
    }
    return duration
  }
  const duration = key => key === 'call' ? 2.6 : clips[key]?.[1] || 0
  window.SFX = Object.freeze({unlock, mute, play, voice, stopVoice, duration})
})()
