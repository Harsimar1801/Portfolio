import { useEffect, useRef, useState } from 'react'

const VOLUME_KEY = 'harsimar-music-volume'
function savedVolume() {
  try {
    const value = window.localStorage.getItem(VOLUME_KEY)
    return value !== null && Number.isFinite(Number(value)) ? Math.max(0,Math.min(100,Number(value))) : 25
  } catch { return 25 }
}

export default function MusicControls({ menu = false }) {
  const wind = useRef(null)
  const audio = useRef(null)
  const request = useRef(0)
  const [enabled, setEnabled] = useState(false)
  const [volume, setVolume] = useState(savedVolume)
  const [error, setError] = useState('')

  useEffect(() => {
    const player = audio.current
    player.volume = savedVolume() / 100
    const ambience = wind.current
    if(ambience)ambience.volume=player.volume*.22
    return () => {
      request.current++
      player.pause()
      player.removeAttribute('src')
      player.load()
      if(ambience){ambience.pause();ambience.removeAttribute('src');ambience.load()}
    }
  }, [])

  async function toggle() {
    const player = audio.current
    const attempt = ++request.current
    setError('')
    if (enabled) {
      player.pause()
      wind.current?.pause()
      player.currentTime = 0
      setEnabled(false)
      return
    }
    // Called directly by a visitor gesture, never from a mount effect.
    player.src ||= '/assets/audio/moonlit-commit.wav'
    setEnabled(true)
    try {
      const playback=player.play()
      if(wind.current){
        wind.current.src ||= '/assets/audio/overlook-wind.wav'
        wind.current.play().catch(()=>{})
      }
      await playback
    } catch {
      if (attempt === request.current) {
        wind.current?.pause()
        setEnabled(false)
        setError('Music unavailable. Tap to retry.')
      }
    }
  }

  function changeVolume(event) {
    const next = Number(event.target.value)
    setVolume(next)
    audio.current.volume = next / 100
    audio.current.muted = next === 0
    if(wind.current)wind.current.volume=next/100*.22
    try { window.localStorage.setItem(VOLUME_KEY,String(next)) } catch { /* Optional persistence. */ }
  }

  return <div className="music-controls" role="group" aria-label="Background music">
    {menu && <audio ref={wind} loop preload="none" aria-hidden="true" />}
    <audio ref={audio} loop preload="none" aria-label="Town background soundtrack" />
    <button type="button" onClick={toggle} aria-pressed={enabled} aria-label={enabled ? 'Stop background music' : 'Play background music'}>♫ {enabled ? 'ON' : 'OFF'}</button>
    <label>VOL <input aria-label="Music volume" type="range" min="0" max="100" step="5" value={volume} onChange={changeVolume} onKeyDown={(event) => event.stopPropagation()} /></label>
    <output aria-live="polite">{volume === 0 ? 'MUTED' : `${volume}%`}</output>
    {error && <span className="music-error" role="status">{error}</span>}
  </div>
}
