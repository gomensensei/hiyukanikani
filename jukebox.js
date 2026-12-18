// One visible YouTube IFrame player. Set volume before asking for playback.
(() => {
  'use strict'
  const host = document.getElementById('jukebox')
  const tracks = window.HIYU_MUSIC
  const labels = {
    ja: {
      heading: '坂川陽香が参加するユニット曲', close: '停止して閉じる', prev: '前の曲', next: '次の曲',
      play: '再生', pause: '一時停止', retry: '再試行', listen: 'YouTube Music で聴く',
      loading: '読み込み中…', muted: 'ゲームの音がオフになっています。',
      offline: '接続できません。通信環境を確認して、もう一度お試しください。',
      error: 'ここでは再生できません。下のリンクから同じ曲を開けます。',
      local: 'ゲームを localhost で開くか、下のリンクから曲を再生してください。',
      blocked: 'ゲームを始めるか、再生ボタンを押すと音楽が流れます。'
    },
    'zh-HK': {
      heading: '有坂川陽香參與的小組曲', close: '停止並關閉', prev: '上一首', next: '下一首',
      play: '播放', pause: '暫停', retry: '重試', listen: '在 YouTube Music 收聽',
      loading: '載入中…', muted: '遊戲已靜音。',
      offline: '連線失敗，請檢查網絡後再試。',
      error: '未能在此播放，請使用下方連結收聽同一首歌曲。',
      local: '請以 localhost 開啟遊戲，或使用下方連結收聽歌曲。',
      blocked: '請開始遊戲或按播放按鈕收聽歌曲。'
    },
    en: {
      heading: 'Unit songs featuring Hiyuka Sakagawa', close: 'Stop and close', prev: 'Previous track', next: 'Next track',
      play: 'Play', pause: 'Pause', retry: 'Retry', listen: 'Open in YouTube Music',
      loading: 'Loading…', muted: 'Game sound is off.',
      offline: 'Could not connect. Check your connection and try again.',
      error: 'This track cannot play here. Use the link below to listen on YouTube Music.',
      local: 'Open the game on localhost or use the link below to listen.',
      blocked: 'Start the game or press Play to hear the music.'
    }
  }
  const icons = {
    note: 'M9 18V5l12-3v13a4 3 0 1 1-2-2.6V7L11 9v9a4 3 0 1 1-2-2.6Z',
    prev: 'M5 5h2v14H5zm14 0v14L8 12Z',
    next: 'M17 5h2v14h-2zM5 5v14l11-7Z',
    play: 'M6 3v18l15-9Z', pause: 'M5 4h5v16H5zm9 0h5v16h-5z',
    retry: 'M20 5v6h-6l2.7-2.7A6 6 0 1 0 18 14h3a9 9 0 1 1-2.2-7.8Z',
    close: 'M5 7l2-2 5 5 5-5 2 2-5 5 5 5-2 2-5-5-5 5-2-2 5-5Z',
    link: 'M7 4h13v13h-3V9.1L5.9 20.2l-2.1-2.1L14.9 7H7Z'
  }
  const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor"><path d="${icons[key]}"/></svg>`
  const style = document.createElement('style')
  style.textContent = `
    #jukebox[hidden],#jukebox [hidden]{display:none!important}
    #jukebox .jb-card{box-sizing:border-box;width:100%;padding:10px 12px 12px;color:#163850;background:#fffaf0;border:2px solid #163850;border-radius:22px;box-shadow:0 4px #163850;font:inherit;font-size:14px;text-align:center;line-height:1.45}
    #jukebox .jb-row{display:flex;align-items:center;justify-content:space-between;gap:5px}
    #jukebox .jb-heading,#jukebox .jb-link{display:flex;align-items:center;justify-content:center;gap:5px;font-weight:800}
    #jukebox .jb-heading svg{color:#f7586e;flex-shrink:0}
    #jukebox .jb-heading span{text-wrap:balance}
    #jukebox .jb-frame,#jukebox iframe{display:block;width:100%;height:200px;min-width:200px;border:0;background:#163850}
    #jukebox .jb-frame{margin:5px 0 10px}
    #jukebox .jb-title{font-size:18px;font-weight:900;overflow-wrap:anywhere}
    #jukebox .jb-unit{font-size:12px;font-weight:600;overflow-wrap:anywhere}
    #jukebox .jb-count{font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;color:#007377;white-space:nowrap}
    #jukebox .jb-controls{max-width:270px;margin:10px auto 6px;gap:8px}
    #jukebox .jb-btn{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:5px;min-width:42px;min-height:42px;border-radius:24px;padding:0 8px;border:2px solid #163850;color:#163850;background:white;box-shadow:0 2px #163850;font:inherit;font-weight:800;cursor:pointer;touch-action:manipulation}
    #jukebox .jb-btn:active{transform:translateY(2px);box-shadow:none}
    #jukebox .jb-btn:disabled{opacity:.6;cursor:wait}
    #jukebox .jb-close{border:0;padding:0;box-shadow:none;background:transparent}
    #jukebox .jb-play{flex:1;color:white;background:#006f74}
    #jukebox .jb-btn:focus-visible,#jukebox a:focus-visible{outline:3px solid #f7586e;outline-offset:2px}
    #jukebox .jb-info{font-size:12px;margin-top:10px;overflow-wrap:anywhere}
    #jukebox .jb-link{color:#006f74;font-size:13px;min-height:34px;text-decoration:underline;text-underline-offset:3px}
    #jukebox .jb-link svg{width:15px}
    @media(hover:hover){#jukebox .jb-btn:enabled:hover{background:#b5f0df;color:#163850}}
  `
  document.head.append(style)
  host.innerHTML = `
    <div class="jb-card">
      <div class="jb-row">
        <div class="jb-heading">${icon('note')}<span></span></div>
        <span class="jb-count"></span>
        <button type="button" class="jb-btn jb-close">${icon('close')}</button>
      </div>
      <div class="jb-frame"></div>
      <div aria-live="polite" aria-atomic="true" lang="ja">
        <div class="jb-title"></div><div class="jb-unit"></div>
      </div>
      <div class="jb-row jb-controls">
        <button type="button" class="jb-btn jb-prev">${icon('prev')}</button>
        <button type="button" class="jb-btn jb-play"></button>
        <button type="button" class="jb-btn jb-next">${icon('next')}</button>
      </div>
      <div class="jb-info" role="status"></div>
      <a class="jb-link" target="_blank" rel="noopener"><span></span>${icon('link')}</a>
    </div>`
  const el = name => host.querySelector('.jb-' + name)
  let locale = 'ja', index = 0, player, ready = false, playing = false, muted = false
  let state = '', loadVersion = 0, loadTimer, api, returnFocus
  let volume = 15, speaking = false, restoreTimer
  let opened = false, pending = '', suspended = false, playTimer
  const level = () => speaking ? Math.min(2, volume) : volume

  function render() {
    const lang = labels[locale], track = tracks[index]
    const mode = ['offline', 'error'].includes(state) ? 'retry' : playing ? 'pause' : 'play'
    host.lang = locale
    host.setAttribute('aria-label', lang.heading)
    el('heading span').textContent = lang.heading
    for (const action of ['prev', 'next', 'close']) {
      el(action).setAttribute('aria-label', lang[action])
      el(action).title = lang[action]
    }
    el('count').textContent = `${index + 1} / ${tracks.length}`
    el('title').textContent = track.title
    el('unit').textContent = track.unit
    el('play').innerHTML = icon(mode) + `<span>${lang[mode]}</span>`
    el('play').setAttribute('aria-label', lang[mode])
    el('play').title = lang[mode]
    el('play').disabled = state === 'loading' || state === 'local'
    el('link span').textContent = lang.listen
    el('link').href = 'https://music.youtube.com/watch?v=' + track.id
    el('info').textContent = muted && state === 'blocked' ? lang.muted : lang[state] || (muted ? lang.muted : '')
    el('info').hidden = !el('info').textContent
    el('frame').hidden = state === 'local' || state === 'offline' || state === 'error'
  }

  function release() {
    ++loadVersion
    clearTimeout(loadTimer)
    clearTimeout(playTimer)
    if (player) player.destroy()
    player = null
    ready = playing = suspended = false
    el('frame').replaceChildren()
  }

  // The player must be in the foreground and more than half visible when we
  // initiate automatic playback. A game modal covers the whole page.
  function visibility() {
    if (document.hidden || host.hidden || document.querySelector('dialog[open]')) return 0
    const r = el('frame').getBoundingClientRect()
    if (r.width < 200 || r.height < 200) return 0
    const width = Math.max(0, Math.min(innerWidth, r.right) - Math.max(0, r.left))
    const height = Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(0, r.top))
    return width * height / (r.width * r.height)
  }
  function blocked() {
    clearTimeout(playTimer)
    if (!ready || suspended || playing) return
    state = 'blocked'
    render()
  }
  function startIfVisible(gesture = false) {
    if (!ready || playing || muted || !pending || visibility() <= .5) return
    if (pending === 'gesture' && (!gesture || player.getPlayerState() === YT.PlayerState.BUFFERING)) return
    // At most one retry from game input. The player controls remain available.
    pending = gesture ? '' : 'gesture'
    suspended = false
    state = ''
    render()
    player.playVideo()
    clearTimeout(playTimer)
    playTimer = setTimeout(() => {
      if (ready && player.getPlayerState() <= 0) blocked()
    }, 2200)
  }
  function checkVisibility() {
    if (!ready) return
    if (!visibility() && playing && !suspended) {
      suspended = true
      pending = 'resume'
      playing = false
      player.pauseVideo()
      render()
    } else startIfVisible()
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(checkVisibility, {threshold:[0, .001, .501, 1]})
    observer.observe(el('frame'))
  } else {
    window.addEventListener('scroll', checkVisibility, {passive:true})
  }
  window.addEventListener('resize', checkVisibility)
  document.addEventListener('visibilitychange', checkVisibility)
  const modal = document.getElementById('pop')
  if (modal) new MutationObserver(checkVisibility).observe(modal, {attributes:true, attributeFilter:['open']})
  document.addEventListener('click', event => {
    if (!pending || muted || !event.isTrusted || !event.target.closest('#stage button, #pop button')) return
    // The camera can bring an offscreen player into view on a landscape phone.
    if (visibility() > .5) startIfVisible(true)
    else requestAnimationFrame(() => startIfVisible(true))
  }, true)

  // All open/close cycles share a single pending download. A failed request
  // must release its callback so retrying cannot accidentally mount two players.
  function loadAPI() {
    if (window.YT?.Player) return Promise.resolve()
    if (api) return api
    api = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      const previous = window.onYouTubeIframeAPIReady
      const timeout = setTimeout(failure, 12000)
      function cleanup() {
        clearTimeout(timeout)
        window.onYouTubeIframeAPIReady = previous
        script.onerror = null
      }
      function failure() {
        cleanup()
        api = null
        script.remove()
        reject()
      }
      window.onYouTubeIframeAPIReady = () => {
        cleanup()
        resolve()
        previous?.()
      }
      script.src = 'https://www.youtube.com/iframe_api'
      script.referrerPolicy = 'strict-origin-when-cross-origin'
      script.onerror = failure
      document.head.append(script)
    })
    return api
  }

  function load() {
    release()
    if (!/^https?:$/.test(location.protocol)) {
      state = 'local'
      render()
      return
    }
    const version = loadVersion
    function failed() {
      if (version !== loadVersion) return
      release()
      state = 'offline'
      render()
    }
    function init() {
      if (version !== loadVersion) return
      const mount = document.createElement('div')
      el('frame').append(mount)
      player = new window.YT.Player(mount, {
        width: '100%', height: 200, videoId: tracks[index].id,
        playerVars: { origin: location.origin, playsinline: 1, hl: locale === 'zh-HK' ? 'zh-TW' : locale },
        events: {
          onReady() {
            if (version !== loadVersion) return
            clearTimeout(loadTimer)
            ready = true
            player.setVolume(level())
            if (muted) player.mute()
            state = ''
            render()
            startIfVisible()
          },
          onStateChange({data}) {
            if (version !== loadVersion || !ready) return
            if (data === YT.PlayerState.ENDED) return change(1, true)
            if (data === YT.PlayerState.PLAYING) {
              clearTimeout(playTimer)
              playing = true
              pending = state = ''
              suspended = false
              render()
              checkVisibility()
            } else if (data === YT.PlayerState.PAUSED && playing) {
              // A pause in YouTube's own controls cancels automatic resumption.
              playing = false
              pending = ''
              state = ''
              render()
            }
          },
          onError() {
            if (version !== loadVersion) return
            release()
            state = location.hostname === '127.0.0.1' ? 'local' : 'error'
            render()
          },
          onAutoplayBlocked() {
            if (version === loadVersion) blocked()
          }
        }
      })
    }
    state = 'loading'
    render()
    loadTimer = setTimeout(failed, 15000)
    loadAPI().then(init).catch(failed)
  }

  function change(step, resume = playing || !!pending) {
    index = (index + step + tracks.length) % tracks.length
    if (ready) {
      clearTimeout(playTimer)
      playing = suspended = false
      state = pending = ''
      if (resume && !muted && visibility() > .5) {
        pending = 'gesture'
        player.loadVideoById(tracks[index].id)
      } else {
        if (resume) pending = 'resume'
        player.cueVideoById(tracks[index].id)
      }
    } else if (state === 'loading' && player) return load()
    render()
  }

  function stop() {
    if (host.hidden) return false
    const focus = host.contains(document.activeElement)
    release()
    pending = ''
    host.hidden = true
    host.removeAttribute('data-auto')
    if (focus) returnFocus?.focus({preventScroll: true})
    window.dispatchEvent(new CustomEvent('hiyu:jukebox', {detail: {open: false}}))
    return false
  }
  function open(automatic) {
    opened = true
    pending = automatic ? 'auto' : ''
    returnFocus = automatic ? document.getElementById('music') : document.activeElement
    host.toggleAttribute('data-auto', automatic)
    host.hidden = false
    load()
    if (!automatic) el('close').focus({preventScroll: true})
    window.dispatchEvent(new CustomEvent('hiyu:jukebox', {detail: {open: true, auto: automatic}}))
    return true
  }
  function auto() {
    if (opened || !/^https?:$/.test(location.protocol)) return !host.hidden
    index = Math.floor(Math.random() * tracks.length)
    return open(true)
  }
  function toggle() {
    return host.hidden ? open(false) : stop()
  }
  function mute(value) {
    if (muted === Boolean(value)) return
    muted = Boolean(value)
    if (ready) muted ? player.mute() : player.unMute()
    render()
    if (!muted) startIfVisible(Boolean(navigator.userActivation?.isActive))
  }
  function lang(value) {
    locale = Object.hasOwn(labels, value) ? value : 'ja'
    render()
  }

  function restore() {
    speaking = false
    if (ready) player.setVolume(volume)
  }
  window.addEventListener('hiyu:voice', ({detail}) => {
    clearTimeout(restoreTimer)
    if (!detail?.seconds) {
      if (speaking) restoreTimer = setTimeout(restore, 60)
      return
    }
    if (!speaking && ready) volume = player.getVolume()
    speaking = true
    if (ready) player.setVolume(level())
    restoreTimer = setTimeout(restore, detail.seconds * 1000 + 250)
  })
  el('close').onclick = stop
  el('prev').onclick = () => change(-1)
  el('next').onclick = () => change(1)
  el('play').onclick = () => {
    if (!ready) {
      pending = 'auto'
      return load()
    }
    clearTimeout(playTimer)
    suspended = false
    pending = ''
    if (playing) player.pauseVideo()
    else player.playVideo()
  }
  host.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      stop()
    }
  })
  window.Jukebox = Object.freeze({auto, toggle, mute, lang, stop})
})()
