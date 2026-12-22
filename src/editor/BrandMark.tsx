import type { CSSProperties } from 'react'

/** 万维画布标识：竹绿圆角方块里的一道「万」字连笔，右上角一枚杏橙光点 */
export function BrandMark({ size = 30, style }: { size?: number; style?: CSSProperties }) {
  return (
    <span
      className="brand-mark"
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.3), ...style }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" width={size} height={size}>
        <defs>
          <linearGradient id="wm-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4B9A82" />
            <stop offset="0.55" stopColor="#2F6B57" />
            <stop offset="1" stopColor="#1F4D3E" />
          </linearGradient>
          <radialGradient id="wm-light" cx="0.25" cy="0.1" r="0.9">
            <stop offset="0" stopColor="rgba(255,255,255,.35)" />
            <stop offset="0.6" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
        </defs>
        <rect width="64" height="64" rx="18" fill="url(#wm-grad)" />
        <rect width="64" height="64" rx="18" fill="url(#wm-light)" />
        <path
          d="M14 20.5 L21.5 43.5 L31.5 27.5 L41.5 43.5 L49 20.5"
          fill="none"
          stroke="#FBF8EF"
          strokeWidth="5.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="49.5" cy="15.5" r="4.2" fill="#F3B36F" stroke="#FBF8EF" strokeWidth="1.4" />
      </svg>
    </span>
  )
}
