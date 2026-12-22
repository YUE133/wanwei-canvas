import { Ban, ImagePlus, Upload, X } from 'lucide-react'
import { useRef } from 'react'
import { ICON_LABELS, ICON_MAP } from '../lowcode/icons'
import type { ControlDef } from '../lowcode/types'
import { useDesignStore } from '../store/useDesignStore'

interface Props {
  control: ControlDef
  value: any
  onChange: (value: any) => void
}

function pickHex(value: any): string {
  const s = String(value ?? '')
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s
  if (/^#[0-9a-fA-F]{8}$/.test(s)) return s.slice(0, 7)
  if (/^#[0-9a-fA-F]{3}$/.test(s)) return '#' + s.slice(1).split('').map((c) => c + c).join('')
  const m = s.match(/#[0-9a-fA-F]{6}/)
  return m ? m[0] : '#2F6B57'
}

/** 根据物料清单里的 kind 自动渲染对应控件 —— 属性面板本身不含任何组件专属逻辑 */
export function PropertyControl({ control, value, onChange }: Props) {
  const { kind, suffix, min, max, step, placeholder, options, label } = control

  switch (kind) {
    case 'textarea':
      return (
        <textarea
          className="ctrl-textarea"
          rows={3}
          value={String(value ?? '')}
          placeholder={placeholder}
          spellCheck={false}
          onChange={(e) => onChange(e.target.value)}
        />
      )

    case 'text':
      return (
        <input
          className="ctrl-input"
          type="text"
          value={String(value ?? '')}
          placeholder={placeholder}
          spellCheck={false}
          onChange={(e) => onChange(e.target.value)}
        />
      )

    case 'number': {
      const n = Number(value)
      return (
        <div className="ctrl-number">
          <input
            type="number"
            value={Number.isFinite(n) ? n : ''}
            min={min}
            max={max}
            step={step ?? 1}
            onChange={(e) => {
              const raw = e.target.value
              if (raw === '' || raw === '-') return
              const v = Number(raw)
              if (Number.isFinite(v)) onChange(v)
            }}
            onBlur={(e) => {
              let v = Number(e.target.value)
              if (!Number.isFinite(v)) v = Number(value) || 0
              if (min !== undefined) v = Math.max(min, v)
              if (max !== undefined) v = Math.min(max, v)
              if (v !== Number(value)) onChange(v)
            }}
          />
          {suffix && <span>{suffix}</span>}
        </div>
      )
    }

    case 'slider': {
      const n = Number(value) || 0
      return (
        <div className="ctrl-slider">
          <input
            type="range"
            min={min ?? 0}
            max={max ?? 100}
            step={step ?? 1}
            value={n}
            style={{ ['--pct' as any]: `${Math.max(0, Math.min(100, ((n - (min ?? 0)) / ((max ?? 100) - (min ?? 0))) * 100))}%` }}
            onChange={(e) => onChange(Number(e.target.value))}
          />
          <span className="ctrl-slider-val">
            {Number.isInteger(step ?? 1) ? Math.round(n) : n}
            {suffix && <i>{suffix}</i>}
          </span>
        </div>
      )
    }

    case 'color':
      return (
        <div className="ctrl-color">
          <label className="color-swatch" title="打开调色盘">
            <span className="color-swatch-checker" />
            <span className="color-swatch-fill" style={{ background: String(value ?? 'transparent') }} />
            <input type="color" value={pickHex(value)} onChange={(e) => onChange(e.target.value)} />
          </label>
          <input
            className="ctrl-input color-text"
            type="text"
            spellCheck={false}
            value={String(value ?? '')}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      )

    case 'select':
      return (
        <div className="ctrl-select-wrap">
          <select
            className="ctrl-select"
            value={String(value ?? '')}
            onChange={(e) => {
              const found = (options || []).find((o) => String(o.value) === e.target.value)
              onChange(found ? found.value : e.target.value)
            }}
          >
            {(options || []).map((o) => (
              <option key={String(o.value)} value={String(o.value)}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      )

    case 'segmented':
      return (
        <div className="ctrl-segmented">
          {(options || []).map((o) => {
            const on = String(o.value) === String(value)
            return (
              <button key={String(o.value)} type="button" className={on ? 'is-active' : ''} onClick={() => onChange(o.value)}>
                {o.label}
              </button>
            )
          })}
        </div>
      )

    case 'toggle':
      return (
        <button
          type="button"
          role="switch"
          aria-checked={!!value}
          aria-label={label}
          className={`ctrl-toggle${value ? ' is-on' : ''}`}
          onClick={() => onChange(!value)}
        >
          <span />
        </button>
      )

    case 'icon':
      return <IconGrid value={String(value ?? '')} onChange={onChange} allowNone={!!control.allowNone} />

    case 'image':
      return <ImageControl value={String(value ?? '')} onChange={onChange} />

    default:
      return null
  }
}

/* ------------------------------ 图标选择网格 ------------------------------ */

function IconGrid({ value, onChange, allowNone }: { value: string; onChange: (v: string) => void; allowNone: boolean }) {
  return (
    <div className="icon-grid" role="listbox" aria-label="选择图标">
      {allowNone && (
        <button
          type="button"
          className={`icon-cell${value === 'none' ? ' is-active' : ''}`}
          title="无图标"
          onClick={() => onChange('none')}
        >
          <Ban size={16} strokeWidth={1.8} />
        </button>
      )}
      {Object.entries(ICON_MAP).map(([name, Icon]) => (
        <button
          key={name}
          type="button"
          className={`icon-cell${value === name ? ' is-active' : ''}`}
          title={ICON_LABELS[name] || name}
          onClick={() => onChange(name)}
        >
          <Icon size={16} strokeWidth={1.8} />
        </button>
      ))}
    </div>
  )
}

/* ------------------------------ 图片上传控件 ------------------------------ */

function ImageControl({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const onFile = (file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      useDesignStore.getState().notify('请选择图片文件（PNG / JPG / SVG / WebP）', 'error')
      return
    }
    if (file.size > 4 * 1024 * 1024) {
      useDesignStore.getState().notify('图片超过 4MB，建议压缩后再上传', 'error')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result)
        useDesignStore.getState().notify('图片已上传到画布元素', 'success')
      }
    }
    reader.onerror = () => useDesignStore.getState().notify('图片读取失败，请重试', 'error')
    reader.readAsDataURL(file)
  }

  return (
    <div className="image-control">
      {value ? (
        <div className="image-current">
          <img src={value} alt="当前图片预览" />
          <div className="image-current-actions">
            <button type="button" onClick={() => inputRef.current?.click()}>
              <Upload size={13} /> 替换
            </button>
            <button type="button" className="is-danger" onClick={() => onChange('')}>
              <X size={13} /> 移除
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="image-drop" onClick={() => inputRef.current?.click()}>
          <ImagePlus size={18} strokeWidth={1.7} />
          <span>上传本地图片</span>
          <i>PNG / JPG / SVG / WebP · ≤ 4MB</i>
        </button>
      )}
      {value && value.startsWith('data:') === false && (
        <input
          className="ctrl-input image-url"
          type="text"
          value={value}
          spellCheck={false}
          placeholder="图片地址 https://…"
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          onFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </div>
  )
}
