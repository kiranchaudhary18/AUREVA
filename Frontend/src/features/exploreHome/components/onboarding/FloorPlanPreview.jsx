const CATEGORY_FILL = {
  living: '#EDE3D4',
  dining: '#E7DAC6',
  lounge: '#EFE7DA',
  bedroom: '#F4EFE6',
  kitchen: '#DFCEB8',
  bathroom: '#D8C7B1',
  workspace: '#E4D5C2',
}

const CATEGORY_ACTIVE_FILL = {
  living: '#D9C3A8',
  dining: '#D4BC9F',
  lounge: '#DDD0BC',
  bedroom: '#E4D5C2',
  kitchen: '#CCAFA0',
  bathroom: '#C9B39A',
  workspace: '#D4BD9F',
}

/**
 * Renders a crisp illustrative 2D architectural floor-plan preview for a home layout
 * using AUREVA's exact brand palette. Normalized 0..100 x 0..68 space — not to scale.
 */
export function FloorPlanPreview({
  layout,
  large = false,
  hoveredRoomId = null,
  onRoomHover,
}) {
  if (!layout) return null

  return (
    <div className="relative h-full w-full select-none bg-[#F4EFE6]">
      <svg
        viewBox="0 0 100 68"
        role="img"
        aria-label={`Illustrative 2D floor plan for ${layout.title}`}
        className="h-full w-full"
      >
        {/* Subtle drafting grid lines */}
        <defs>
          <pattern
            id={`grid-${layout.layoutId}-${large ? 'lg' : 'sm'}`}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 6 0 L 0 0 0 6"
              fill="none"
              stroke="#A47C59"
              strokeOpacity={large ? '0.1' : '0.07'}
              strokeWidth="0.2"
            />
          </pattern>
        </defs>
        <rect
          x="0"
          y="0"
          width="100"
          height="68"
          fill={`url(#grid-${layout.layoutId}-${large ? 'lg' : 'sm'})`}
        />

        {/* Room zones */}
        {layout.rooms.map((room) => {
          const isHovered = large && hoveredRoomId === room.id
          const fill = isHovered
            ? CATEGORY_ACTIVE_FILL[room.category] || '#E4D5C2'
            : CATEGORY_FILL[room.category] || '#F4EFE6'
          const fontSize = large
            ? room.w < 16
              ? 2.2
              : room.w < 24
                ? 2.55
                : 3.05
            : room.w < 15
              ? 2.05
              : 2.35

          return (
            <g
              key={room.id}
              onMouseEnter={large ? () => onRoomHover?.(room.id) : undefined}
              onMouseLeave={large ? () => onRoomHover?.(null) : undefined}
              className={large ? 'cursor-pointer transition-colors' : undefined}
            >
              <rect
                x={room.x}
                y={room.y}
                width={room.w}
                height={room.h}
                fill={fill}
                stroke={isHovered ? '#684B38' : '#29251F'}
                strokeWidth={isHovered ? 0.95 : large ? 0.65 : 0.6}
              />

              {/* Subtle architectural room corner mark on large preview */}
              {large && (
                <rect
                  x={room.x + 1.2}
                  y={room.y + 1.2}
                  width={Math.max(0, room.w - 2.4)}
                  height={Math.max(0, room.h - 2.4)}
                  fill="none"
                  stroke="#A47C59"
                  strokeOpacity={isHovered ? '0.45' : '0.18'}
                  strokeWidth="0.22"
                  strokeDasharray="1.2 1.2"
                />
              )}

              {/* Room label */}
              <text
                x={room.x + room.w / 2}
                y={room.y + room.h / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#29251F"
                fontSize={fontSize}
                fontWeight={isHovered ? '600' : '500'}
                letterSpacing="0.06"
                style={{ fontFamily: 'var(--font-sans, sans-serif)' }}
              >
                {room.name.length > 13 && room.w < 18
                  ? room.name.split(' ')[0]
                  : room.name}
              </text>
            </g>
          )
        })}

        {/* Outer crisp residence border */}
        <rect
          x="6"
          y="8"
          width="88"
          height="52"
          fill="none"
          stroke="#29251F"
          strokeWidth={large ? '1.35' : '1.15'}
        />

        {/* Doorway openings rendered cleanly over partition walls */}
        {(layout.doorways || []).map((door, idx) => (
          <g key={`door-${idx}`}>
            <line
              x1={door.x1}
              y1={door.y1}
              x2={door.x2}
              y2={door.y2}
              stroke="#F4EFE6"
              strokeWidth="1.6"
            />
            <line
              x1={door.x1}
              y1={door.y1}
              x2={door.x2}
              y2={door.y2}
              stroke="#A47C59"
              strokeWidth="0.55"
              strokeDasharray="1.1 0.8"
            />
          </g>
        ))}

        {/* Small subtle front-entry marker at bottom of living room */}
        <line
          x1="18"
          y1="60"
          x2="28"
          y2="60"
          stroke="#684B38"
          strokeWidth="1.7"
        />
        {large && (
          <text
            x="23"
            y="64.6"
            textAnchor="middle"
            fill="#684B38"
            fontSize="2.2"
            fontWeight="600"
            letterSpacing="0.2"
            style={{ fontFamily: 'var(--font-sans, sans-serif)' }}
          >
            ENTRY
          </text>
        )}
      </svg>

      {large && (
        <span className="pointer-events-none absolute bottom-2.5 right-3 bg-cream/90 px-2 py-0.5 font-sans text-[9px] uppercase tracking-[0.14em] text-charcoal/58">
          Illustrative layout &bull; Not to scale
        </span>
      )}
    </div>
  )
}
