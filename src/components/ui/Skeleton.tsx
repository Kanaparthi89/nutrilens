import React, { forwardRef } from 'react'

interface BaseSkeletonProps {
  className?: string
  height?: string | number
  width?: string | number
  rounded?: boolean
}

function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(' ')
}

export const Skeleton = forwardRef<HTMLDivElement, BaseSkeletonProps>(
  ({ className = '', height, width, rounded = true }, ref) => {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={cn(
          'shimmer-bg',
          rounded && 'rounded-lg',
          className
        )}
        style={{
          height,
          width
        }}
      />
    )
  }
)

Skeleton.displayName = 'Skeleton'

/* ─────────────────────────────── */

interface SkeletonTextProps {
  lines?: number
  className?: string
  lastLineWidth?: string
  spacing?: string
}

export function SkeletonText({
  lines = 1,
  className = '',
  lastLineWidth = '75%',
  spacing = '0.5rem'
}: SkeletonTextProps) {
  return (
    <div
      className={cn('flex flex-col', className)}
      style={{ gap: spacing }}
      aria-hidden="true"
    >
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn('h-3.5 w-full')}
          style={{
            width: i === lines - 1 && lines > 1 ? lastLineWidth : '100%'
          }}
        />
      ))}
    </div>
  )
}

/* ─────────────────────────────── */

export function SkeletonCircle({
  size = 40,
  className = ''
}: {
  size?: number
  className?: string
}) {
  return (
    <Skeleton
      className={cn('rounded-full', className)}
      width={size}
      height={size}
    />
  )
}