export type HeartBurst = {
  id: number
  x: number
  y: number
}

const AMBIENT_PARTICLES = [
  { left: '6%', delay: '0s', dur: '13s', size: '13px', glyph: '♥' },
  { left: '15%', delay: '2.4s', dur: '15s', size: '10px', glyph: '✦' },
  { left: '24%', delay: '5.1s', dur: '14s', size: '15px', glyph: '❀' },
  { left: '34%', delay: '1.2s', dur: '16s', size: '11px', glyph: '♥' },
  { left: '45%', delay: '6.5s', dur: '13.5s', size: '12px', glyph: '✦' },
  { left: '56%', delay: '3.3s', dur: '15.5s', size: '14px', glyph: '♥' },
  { left: '67%', delay: '7.4s', dur: '14.5s', size: '13px', glyph: '❀' },
  { left: '76%', delay: '1.8s', dur: '16.5s', size: '11px', glyph: '♥' },
  { left: '86%', delay: '4.6s', dur: '13.8s', size: '14px', glyph: '✦' },
  { left: '93%', delay: '8.2s', dur: '15.2s', size: '12px', glyph: '♥' },
]

export function RomanticEffects({
  bursts,
  musicPlaying = false,
}: {
  bursts: HeartBurst[]
  musicPlaying?: boolean
}) {
  return (
    <div className="romantic-fx" aria-hidden="true">
      {AMBIENT_PARTICLES.map((pt, idx) => (
        <span
          key={idx}
          className="fx-petal"
          style={{
            left: pt.left,
            animationDelay: pt.delay,
            animationDuration: pt.dur,
            fontSize: pt.size,
          }}
        >
          {musicPlaying && idx % 3 === 1 ? '♪' : pt.glyph}
        </span>
      ))}

      {bursts.map(b => (
        <span key={b.id} className="tap-heart-group" style={{ left: b.x, top: b.y }}>
          <span className="tap-heart h-a">♥</span>
          <span className="tap-heart h-b">♥</span>
          <span className="tap-heart h-c">✦</span>
        </span>
      ))}
    </div>
  )
}
