import React, { useState, useEffect, useCallback, useRef } from 'react'

const API = '/api'
const CELL = 28
const GRID = 20
const TICK = 150

export default function App() {
  const [state, setState] = useState(null)
  const [dir, setDir]     = useState('RIGHT')
  const [running, setRunning] = useState(false)
  const dirRef  = useRef('RIGHT')
  const stateRef = useRef(null)

  const start = async () => {
    const res = await fetch(`${API}/start`)
    const data = await res.json()
    setState(data)
    stateRef.current = data
    setDir('RIGHT')
    dirRef.current = 'RIGHT'
    setRunning(true)
  }

  const tick = useCallback(async () => {
    const s = stateRef.current
    if (!s || s.game_over) return
    const res = await fetch(`${API}/move`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        snake: s.snake,
        food: s.food,
        direction: dirRef.current,
        score: s.score
      })
    })
    const data = await res.json()
    setState(data)
    stateRef.current = data
    if (data.game_over) setRunning(false)
  }, [])

  useEffect(() => {
    if (!running) return
    const id = setInterval(tick, TICK)
    return () => clearInterval(id)
  }, [running, tick])

  useEffect(() => {
    const handler = (e) => {
      const map = {
        ArrowUp: 'UP', ArrowDown: 'DOWN',
        ArrowLeft: 'LEFT', ArrowRight: 'RIGHT',
        w: 'UP', s: 'DOWN', a: 'LEFT', d: 'RIGHT'
      }
      const next = map[e.key]
      if (!next) return
      const opp = { UP:'DOWN', DOWN:'UP', LEFT:'RIGHT', RIGHT:'LEFT' }
      if (next === opp[dirRef.current]) return
      dirRef.current = next
      setDir(next)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const btnDir = (d) => {
    const opp = { UP:'DOWN', DOWN:'UP', LEFT:'RIGHT', RIGHT:'LEFT' }
    if (d === opp[dirRef.current]) return
    dirRef.current = d
    setDir(d)
  }

  const snake = state?.snake || []
  const food  = state?.food  || []

  return (
    <div style={styles.root}>
      <h1 style={styles.title}>🐍 2D SNAKE</h1>
      <div style={styles.score}>Score: {state?.score ?? 0}</div>

      {/* Canvas */}
      <div style={styles.boardWrap}>
        <div style={{ ...styles.board, width: GRID*CELL, height: GRID*CELL, position:'relative' }}>
          {/* grid dots */}
          {Array.from({length: GRID}).map((_, y) =>
            Array.from({length: GRID}).map((__, x) => (
              <div key={`${x}-${y}`} style={{
                position:'absolute',
                left: x*CELL, top: y*CELL,
                width: CELL, height: CELL,
                borderRight: '1px solid #111',
                borderBottom: '1px solid #111'
              }} />
            ))
          )}
          {/* food */}
          {state && <div style={{
            position:'absolute',
            left: food[0]*CELL+3, top: food[1]*CELL+3,
            width: CELL-6, height: CELL-6,
            background: '#ff4444',
            borderRadius: '50%',
            boxShadow: '0 0 8px #ff4444'
          }} />}
          {/* snake */}
          {snake.map((seg, i) => (
            <div key={i} style={{
              position:'absolute',
              left: seg[0]*CELL+1, top: seg[1]*CELL+1,
              width: CELL-2, height: CELL-2,
              background: i===0 ? '#00ff88' : '#00cc66',
              borderRadius: i===0 ? '6px' : '3px',
              boxShadow: i===0 ? '0 0 10px #00ff88' : 'none',
              transition: 'none'
            }} />
          ))}
          {/* overlay */}
          {(!state || state.game_over) && (
            <div style={styles.overlay}>
              {state?.game_over
                ? <><div style={styles.gameOver}>GAME OVER</div><div style={styles.finalScore}>Score: {state.score}</div></>
                : <div style={styles.press}>Press START to play</div>
              }
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div style={styles.controls}>
        <button style={styles.startBtn} onClick={start}>▶ {state ? 'RESTART' : 'START'}</button>
      </div>

      {/* D-pad for mobile */}
      <div style={styles.dpad}>
        <div style={styles.dpadRow}>
          <button style={styles.dBtn} onClick={() => btnDir('UP')}>▲</button>
        </div>
        <div style={styles.dpadRow}>
          <button style={styles.dBtn} onClick={() => btnDir('LEFT')}>◀</button>
          <button style={{...styles.dBtn, background:'#1a1a1a'}} disabled>·</button>
          <button style={styles.dBtn} onClick={() => btnDir('RIGHT')}>▶</button>
        </div>
        <div style={styles.dpadRow}>
          <button style={styles.dBtn} onClick={() => btnDir('DOWN')}>▼</button>
        </div>
      </div>

      <div style={styles.hint}>Arrow keys / WASD to move</div>
    </div>
  )
}

const styles = {
  root: { display:'flex', flexDirection:'column', alignItems:'center', minHeight:'100vh', background:'#0a0a0a', color:'#fff', padding:'20px', gap:'12px' },
  title: { fontSize:'2rem', letterSpacing:'0.3em', color:'#00ff88', textShadow:'0 0 20px #00ff88' },
  score: { fontSize:'1.2rem', color:'#aaa', letterSpacing:'0.2em' },
  boardWrap: { border:'2px solid #00ff8844', borderRadius:'4px', overflow:'hidden', boxShadow:'0 0 30px #00ff8820' },
  board: { background:'#0d0d0d', overflow:'hidden' },
  overlay: { position:'absolute', inset:0, background:'#000000bb', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'12px' },
  gameOver: { fontSize:'2.5rem', color:'#ff4444', letterSpacing:'0.3em', textShadow:'0 0 20px #ff4444' },
  finalScore: { fontSize:'1.3rem', color:'#fff' },
  press: { fontSize:'1.2rem', color:'#00ff88', letterSpacing:'0.2em' },
  controls: { display:'flex', gap:'12px' },
  startBtn: { padding:'10px 32px', fontSize:'1rem', background:'#00ff88', color:'#000', border:'none', borderRadius:'4px', cursor:'pointer', fontWeight:'bold', letterSpacing:'0.1em', fontFamily:'Courier New' },
  dpad: { display:'flex', flexDirection:'column', alignItems:'center', gap:'4px', marginTop:'8px' },
  dpadRow: { display:'flex', gap:'4px' },
  dBtn: { width:'50px', height:'50px', background:'#1e1e1e', color:'#00ff88', border:'1px solid #333', borderRadius:'6px', fontSize:'1.2rem', cursor:'pointer' },
  hint: { color:'#444', fontSize:'0.8rem', letterSpacing:'0.1em' }
}
