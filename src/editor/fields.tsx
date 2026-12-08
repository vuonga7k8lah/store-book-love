import type { PhotoValue, SlotDef, SlotValue } from '../template/types'

type Props = {
  slot: SlotDef
  value: SlotValue | undefined
  onChange: (v: SlotValue | undefined) => void
  onPhoto: (file: File) => void
}

export function Field({ slot, value, onChange, onPhoto }: Props) {
  if (slot.kind === 'photo') {
    const v = value as PhotoValue | undefined
    return (
      <div className="field">
        <span>{slot.label}</span>
        <label className="btn">
          {v ? 'Đổi ảnh' : '＋ Chọn ảnh'}
          <input type="file" accept="image/*" hidden aria-label={slot.label}
            onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onPhoto(f) }} />
        </label>
        {v && (
          <>
            {([['x', 'Trái – phải', 0, 100, 1], ['y', 'Trên – dưới', 0, 100, 1], ['zoom', 'Phóng to', 1, 3, 0.05]] as const)
              .map(([key, label, min, max, step]) => (
                <label key={key} className="range">
                  {label}
                  <input type="range" min={min} max={max} step={step} value={v[key]}
                    onChange={e => onChange({ ...v, [key]: Number(e.target.value) })} />
                </label>
              ))}
            <button type="button" className="link" onClick={() => onChange(undefined)}>Bỏ ảnh này</button>
          </>
        )}
      </div>
    )
  }

  if (slot.kind === 'list') {
    const list = value as string[]
    return (
      <fieldset className="field">
        <legend>{slot.label}</legend>
        {Array.from({ length: slot.maxItems }, (_, i) => (
          <input key={i} aria-label={`${slot.label} ${i + 1}`} placeholder={`${i + 1}.`} maxLength={slot.maxLength}
            value={list[i] ?? ''}
            onChange={e => onChange(Array.from({ length: slot.maxItems }, (_, j) => (j === i ? e.target.value : list[j] ?? '')))} />
        ))}
      </fieldset>
    )
  }

  const text = (value as string) ?? ''
  const common = { value: text, onChange: (e: { target: { value: string } }) => onChange(e.target.value) }
  return (
    <label className="field">
      {slot.label}
      {slot.kind === 'date' ? <input type="date" {...common} />
        : slot.multiline ? <textarea rows={5} maxLength={slot.max} {...common} />
          : <input maxLength={slot.max} {...common} />}
    </label>
  )
}
