import { useSyncExternalStore } from 'react'
import { changeGraphics, getGraphics, subscribeGraphics, QUALITIES, TIMES, WEATHER, DEFAULT_GRAPHICS } from '../game/graphicsSettings.js'

export default function GraphicsControls() {
  const settings = useSyncExternalStore(subscribeGraphics, getGraphics, () => DEFAULT_GRAPHICS)
  const selects = [
    ['quality', 'Graphics quality', QUALITIES],
    ['time', 'Time of day', TIMES],
    ['weather', 'Weather', WEATHER],
  ]
  const toggles = [
    ['cycle', 'Automatic day/night cycle'],
    ['lighting', 'Dynamic lighting'],
    ['particles', 'Environmental particles'],
    ['reducedMotion', 'Reduce motion'],
  ]
  return <fieldset className="graphics-controls">
    <legend>Town graphics</legend>
    <div className="graphics-selects">{selects.map(([key, label, choices]) => (
      <label key={key}>{label}
        <select value={settings[key]} onChange={event => changeGraphics({ [key]: event.target.value })}>
          {choices.map(choice => <option key={choice} value={choice}>{choice[0].toUpperCase() + choice.slice(1)}</option>)}
        </select>
      </label>
    ))}</div>
    {settings.quality === 'low' && <p className="graphics-note">Low uses ambient lighting only.</p>}
    {toggles.map(([key, label]) => (
      <label className="graphics-toggle" key={key}>
        <input type="checkbox" disabled={key === 'lighting' && settings.quality === 'low'} checked={settings[key]} onChange={event => changeGraphics({ [key]: event.target.checked })} />
        {label}
      </label>
    ))}
  </fieldset>
}
