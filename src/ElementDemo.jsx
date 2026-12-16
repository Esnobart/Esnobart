import { useState } from 'react'
import './element-demo.css'

const elements = [
  { name: 'Fire', color: '#ff8787', path: 'M10 1h3v3h3v4h2v3h2v7h-2v3h-3v2H8v-2H5v-3H3v-6h2V8h2v3h2V6h1z', core: 'M11 12h2v3h2v5H9v-4h2z' },
  { name: 'Ice', color: '#66ecff', path: 'M11 1h2v4h2V3h2v3h-2v2h-2v2h3V8h3V6h2v4h-2v1h4v2h-4v1h2v4h-2v-2h-3v-2h-3v2h2v2h2v3h-2v-2h-2v4h-2v-4H9v2H7v-3h2v-2h2v-2H8v2H5v2H3v-4h2v-1H1v-2h4v-1H3V6h2v2h3v2h3V8H9V6H7V3h2v2h2z' },
  { name: 'Lightning', color: '#ffeb71', path: 'M11 1h9v2h-2v3h-2v3h5v2h-2v2h-2v2h-2v2h-2v2h-2v2H9v2H6v-3h2v-4h2v-2H4v-2h1V9h2V6h2V3h2z' }
]

const start = { energy: 3, damage: 0, mark: null, message: 'Choose an element, then try a different one.' }

function attack(state, name) {
  if (!state.energy) return state
  const reaction = state.mark && state.mark !== name
  const hit = reaction ? 20 : 10
  return {
    energy: state.energy - 1,
    damage: state.damage + hit,
    mark: reaction ? null : name,
    message: reaction
      ? state.mark + ' + ' + name + ' deals 20 damage. Mark cleared.'
      : name + ' deals 10 damage. ' + name + ' mark active.'
  }
}

export default function ElementDemo() {
  const [turn, setTurn] = useState(start)
  return <section className="element-demo" aria-label="Interactive elemental reaction example">
    <div className="demo-bar">
      <strong>Try a combo</strong>
      <button type="button" onClick={() => setTurn(start)}>Reset</button>
    </div>
    <div className="elements">
      {elements.map(({ name, color, path, core }) =>
        <button type="button" key={name} style={{ '--ink': color }}
          disabled={!turn.energy} data-marked={turn.mark === name}
          onClick={() => setTurn(current => attack(current, name))}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" shapeRendering="crispEdges">
            <path d={path} />
            {core && <path d={core} fill="#ffe497" />}
          </svg>
          {name}
        </button>)}
    </div>
    <div role="status" aria-atomic="true">
      <div className="demo-bar">
        <span>Energy <b>{turn.energy} / 3</b></span>
        <span>Damage <b>{turn.damage}</b></span>
      </div>
      <div className="demo-hint">{turn.message}{turn.energy === 0 && ' Reset to try again.'}</div>
    </div>
  </section>
}
