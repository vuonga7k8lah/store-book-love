export type HeartBurst = {
  id: number
  x: number
  y: number
}

const BOKEH_ORBS = [
  { left: '8%', top: '14%', size: '110px', delay: '0s', dur: '11s', hue: 'rgba(255,168,192,0.16)' },
  { left: '78%', top: '18%', size: '140px', delay: '2s', dur: '13s', hue: 'rgba(255,218,165,0.14)' },
  { left: '22%', top: '52%', size: '95px', delay: '4s', dur: '12s', hue: 'rgba(255,140,168,0.14)' },
  { left: '68%', top: '60%', size: '125px', delay: '1.5s', dur: '14s', hue: 'rgba(255,226,182,0.15)' },
  { left: '12%', top: '82%', size: '120px', delay: '3.2s', dur: '12.5s', hue: 'rgba(255,160,185,0.15)' },
  { left: '84%', top: '84%', size: '105px', delay: '5s', dur: '11.5s', hue: 'rgba(255,210,160,0.14)' },
]

const AMBIENT_PARTICLES = [
  { left: '4%', delay: '0s', dur: '11s', size: '14px', glyph: '♥', kind: 'up' },
  { left: '10%', delay: '1.8s', dur: '13s', size: '11px', glyph: '✦', kind: 'twinkle' },
  { left: '16%', delay: '3.6s', dur: '12.5s', size: '15px', glyph: '❀', kind: 'fall' },
  { left: '22%', delay: '0.9s', dur: '14s', size: '12px', glyph: '♥', kind: 'up' },
  { left: '28%', delay: '5.2s', dur: '11.8s', size: '13px', glyph: '🌸', kind: 'fall' },
  { left: '34%', delay: '2.1s', dur: '15s', size: '11px', glyph: '✦', kind: 'up' },
  { left: '40%', delay: '6.4s', dur: '12.2s', size: '14px', glyph: '♥', kind: 'up' },
  { left: '46%', delay: '1.3s', dur: '13.6s', size: '13px', glyph: '❀', kind: 'fall' },
  { left: '52%', delay: '4.4s', dur: '14.4s', size: '11px', glyph: '✦', kind: 'twinkle' },
  { left: '58%', delay: '2.9s', dur: '12.8s', size: '15px', glyph: '♥', kind: 'up' },
  { left: '64%', delay: '7.1s', dur: '13.2s', size: '13px', glyph: '🌸', kind: 'fall' },
  { left: '70%', delay: '0.6s', dur: '15.2s', size: '12px', glyph: '♥', kind: 'up' },
  { left: '75%', delay: '3.9s', dur: '11.6s', size: '14px', glyph: '✦', kind: 'up' },
  { left: '80%', delay: '5.8s', dur: '13.9s', size: '14px', glyph: '❀', kind: 'fall' },
  { left: '85%', delay: '1.6s', dur: '14.8s', size: '12px', glyph: '♥', kind: 'up' },
  { left: '89%', delay: '6.8s', dur: '12.4s', size: '11px', glyph: '✦', kind: 'twinkle' },
  { left: '93%', delay: '2.5s', dur: '13.4s', size: '14px', glyph: '♥', kind: 'up' },
  { left: '97%', delay: '4.9s', dur: '14.1s', size: '13px', glyph: '🌸', kind: 'fall' },
]

const FLIP_SPARKLES = [
  { dx: '-110px', dy: '-90px', glyph: '♥', delay: '0ms' },
  { dx: '105px', dy: '-85px', glyph: '✦', delay: '40ms' },
  { dx: '-135px', dy: '10px', glyph: '❀', delay: '70ms' },
  { dx: '130px', dy: '15px', glyph: '♥', delay: '30ms' },
  { dx: '-85px', dy: '95px', glyph: '✦', delay: '90ms' },
  { dx: '90px', dy: '90px', glyph: '♥', delay: '60ms' },
  { dx: '-35px', dy: '-125px', glyph: '✦', delay: '20ms' },
  { dx: '40px', dy: '120px', glyph: '❀', delay: '80ms' },
]

export function RomanticEffects({
  bursts,
  musicPlaying = false,
  flipKey = 0,
}: {
  bursts: HeartBurst[]
  musicPlaying?: boolean
  flipKey?: number
}) {
  return (
    <div className="romantic-fx" aria-hidden="true">
      {BOKEH_ORBS.map((orb, idx) => (
        <span
          key={`orb-${idx}`}
          className="fx-bokeh"
          style={{
            left: orb.left,
            top: orb.top,
            width: orb.size,
            height: orb.size,
            background: orb.hue,
            animationDelay: orb.delay,
            animationDuration: orb.dur,
          }}
        />
      ))}

      {AMBIENT_PARTICLES.map((pt, idx) => (
        <span
          key={`pt-${idx}`}
          className={`fx-petal fx-${pt.kind}`}
          style={{
            left: pt.left,
            animationDelay: pt.delay,
            animationDuration: pt.dur,
            fontSize: pt.size,
          }}
        >
          {musicPlaying && idx % 3 === 1 ? (idx % 2 === 0 ? '♪' : '♫') : pt.glyph}
        </span>
      ))}

      {flipKey > 0 && (
        <div key={`flip-${flipKey}`} className="flip-sparkle-ring">
          {FLIP_SPARKLES.map((sp, i) => (
            <span
              key={i}
              className="flip-sparkle"
              style={{
                '--dx': sp.dx,
                '--dy': sp.dy,
                animationDelay: sp.delay,
              } as React.CSSProperties}
            >
              {sp.glyph}
            </span>
          ))}
        </div>
      )}

      {bursts.map(b => (
        <span key={b.id} className="tap-heart-group" style={{ left: b.x, top: b.y }}>
          <span className="tap-heart h-a">♥</span>
          <span className="tap-heart h-b">♥</span>
          <span className="tap-heart h-c">✦</span>
          <span className="tap-heart h-d">❀</span>
        </span>
      ))}
    </div>
  )
}
