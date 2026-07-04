import React, { forwardRef, memo } from 'react'

export interface IconProps {
  name: IconName
  size?: number
  className?: string
  strokeWidth?: number
  style?: React.CSSProperties
  title?: string
}

export type IconName =
  | 'search' | 'x' | 'menu' | 'close'
  | 'heart' | 'heart-filled'
  | 'bookmark' | 'bookmark-filled'
  | 'scale' | 'chart-bar' | 'chart-pie'
  | 'calendar' | 'clipboard'
  | 'sun' | 'moon'
  | 'home' | 'arrow-left' | 'arrow-right' | 'chevron-down' | 'chevron-up'
  | 'check' | 'info' | 'warning' | 'external-link'
  | 'download' | 'share' | 'trash' | 'plus' | 'minus'
  | 'filter' | 'sort' | 'grid' | 'list'
  | 'leaf' | 'fire' | 'drop' | 'bolt'
  | 'star' | 'clock' | 'eye' | 'refresh'

const PATHS = {
  search: 'M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z',
  x: 'M18 6L6 18M6 6l12 12',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'M18 6L6 18M6 6l12 12',

  heart: 'M12 21.23l7.78-7.78a5.5 5.5 0 0 0-7.78-7.78L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23z',

  bookmark: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z',

  scale: 'M12 3v18M3 9h18M3 15h18',
  'chart-bar': 'M18 20V10M12 20V4M6 20v-6',
  'chart-pie': 'M21.21 15.89A10 10 0 1 1 8 2.83M22 12A10 10 0 0 0 12 2v10z',

  calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',

  clipboard: 'M16 4h2a2 2 0 0 1 2 2v14H6V6a2 2 0 0 1 2-2h2',
  sun: 'M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10z',
  moon: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',

  home: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',

  'arrow-left': 'M19 12H5M12 5l-7 7 7 7',
  'arrow-right': 'M5 12h14M12 5l7 7-7 7',

  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-up': 'M18 15l-6-6-6 6',

  check: 'M20 6L9 17l-5-5',
  info: 'M12 16v-4M12 8h.01M12 2a10 10 0 1 0 0 20a10 10 0 0 0 0-20z',
  warning: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86z',

  'external-link': 'M18 13v6H5V8h6M15 3h6v6M10 14L21 3',

  download: 'M12 3v12M7 10l5 5 5-5M5 21h14',

  share: 'M12 2v13M16 6l-4-4-4 4M4 12v8h16v-8',

  trash: 'M3 6h18M6 6l1 14h10l1-14M10 11v6M14 11v6',

  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',

  filter: 'M22 3H2l8 9v7l4 2v-9z',
  sort: 'M3 6h18M7 12h10M11 18h6',

  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M3 6h.01M3 12h.01M3 18h.01M8 6h13M8 12h13M8 18h13',

  leaf: 'M2 22c6-6 12-10 20-12-2 8-6 14-12 16-4 1-6-2-8-4z',
  fire: 'M12 2c0 6-6 8-6 14a6 6 0 0 0 12 0c0-6-6-8-6-14z',
  drop: 'M12 2L5.5 13.5a7 7 0 1 0 13 0L12 2z',
  bolt: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z',

  star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77 5.82 21.02 7 14.14 2 9.27l6.91-1.01z',

  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',

  refresh: 'M3 12a9 9 0 0 1 15-6M21 12a9 9 0 0 1-15 6'
} as const satisfies Record<IconName, string>

const FILLED_ICONS = new Set<IconName>(['heart-filled', 'bookmark-filled'])

export const Icon = memo(
  forwardRef<SVGSVGElement, IconProps>(function Icon(
    { name, size = 20, className = '', strokeWidth = 1.75, style, title },
    ref
  ) {
    const isFilled = FILLED_ICONS.has(name)
    const baseName = name.replace('-filled', '') as IconName
    const d = PATHS[baseName]

    if (!d) return null

    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={isFilled ? 'currentColor' : 'none'}
        stroke={isFilled ? 'none' : 'currentColor'}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        style={style}
        aria-hidden={title ? undefined : true}
        role="img"
      >
        {title && <title>{title}</title>}
        <path d={d} />
      </svg>
    )
  })
)

Icon.displayName = 'Icon'