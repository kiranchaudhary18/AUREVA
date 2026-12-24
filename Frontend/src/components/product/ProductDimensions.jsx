import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'

function DimensionBlueprint({ silhouette, width, height, depth }) {
  return (
    <svg
      viewBox="0 0 360 220"
      className="h-auto w-full max-w-md text-charcoal"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      role="img"
      aria-label="Product dimensions schematic"
    >
      {/* Furniture silhouette */}
      {silhouette === 'sofa' && (
        <g stroke="#29251F">
          <rect x="65" y="75" width="230" height="70" />
          <rect x="65" y="108" width="230" height="37" />
          <line x1="90" y1="108" x2="90" y2="145" />
          <line x1="270" y1="108" x2="270" y2="145" />
          <line x1="142" y1="75" x2="142" y2="145" />
          <line x1="218" y1="75" x2="218" y2="145" />
          <rect x="82" y="145" width="196" height="10" fill="#E4D5C2" />
        </g>
      )}
      {silhouette === 'bed' && (
        <g stroke="#29251F">
          <rect x="80" y="65" width="200" height="58" fill="#E4D5C2" fillOpacity="0.45" />
          <rect x="75" y="110" width="210" height="34" />
          <rect x="102" y="92" width="68" height="22" />
          <rect x="190" y="92" width="68" height="22" />
          <rect x="84" y="144" width="192" height="10" fill="#A47C59" fillOpacity="0.3" />
        </g>
      )}
      {silhouette === 'chair' && (
        <g stroke="#29251F">
          <path d="M125 65 C150 55, 210 55, 235 65 L230 112 L130 112 Z" fill="#E4D5C2" fillOpacity="0.4" />
          <rect x="122" y="112" width="116" height="16" />
          <line x1="132" y1="128" x2="124" y2="158" />
          <line x1="228" y1="128" x2="236" y2="158" />
        </g>
      )}
      {silhouette === 'storage' && (
        <g stroke="#29251F">
          <rect x="70" y="72" width="220" height="72" fill="#E4D5C2" fillOpacity="0.3" />
          <line x1="143" y1="72" x2="143" y2="144" />
          <line x1="217" y1="72" x2="217" y2="144" />
          <rect x="84" y="144" width="192" height="12" fill="#A47C59" fillOpacity="0.35" />
        </g>
      )}
      {silhouette === 'lamp' && (
        <g stroke="#29251F">
          <path d="M150 52 L210 52 L226 92 L134 92 Z" fill="#E4D5C2" fillOpacity="0.55" />
          <line x1="180" y1="92" x2="180" y2="150" />
          <ellipse cx="180" cy="153" rx="34" ry="7" fill="#A47C59" fillOpacity="0.25" />
        </g>
      )}
      {silhouette === 'mirror' && (
        <g stroke="#29251F">
          <circle cx="180" cy="108" r="56" fill="#E4D5C2" fillOpacity="0.25" />
          <circle cx="180" cy="108" r="51" strokeWidth="0.9" strokeDasharray="3 3" />
        </g>
      )}
      {silhouette === 'table' && (
        <g stroke="#29251F">
          <rect x="65" y="78" width="230" height="12" fill="#A47C59" fillOpacity="0.35" />
          <rect x="108" y="90" width="26" height="64" fill="#E4D5C2" fillOpacity="0.5" />
          <rect x="226" y="90" width="26" height="64" fill="#E4D5C2" fillOpacity="0.5" />
        </g>
      )}

      {/* Width dimension line (bottom) */}
      <g stroke="#A47C59" strokeWidth="1">
        <line x1="65" y1="182" x2="295" y2="182" />
        <line x1="65" y1="175" x2="65" y2="189" />
        <line x1="295" y1="175" x2="295" y2="189" />
      </g>
      <text
        x="180"
        y="202"
        textAnchor="middle"
        fill="#684B38"
        stroke="none"
        fontSize="11"
        fontFamily="Inter, sans-serif"
        letterSpacing="1.6"
      >
        WIDTH: {width}
      </text>

      {/* Height dimension line (right) */}
      <g stroke="#A47C59" strokeWidth="1">
        <line x1="322" y1="58" x2="322" y2="156" />
        <line x1="315" y1="58" x2="329" y2="58" />
        <line x1="315" y1="156" x2="329" y2="156" />
      </g>
      <text
        x="344"
        y="107"
        textAnchor="middle"
        fill="#684B38"
        stroke="none"
        fontSize="10"
        fontFamily="Inter, sans-serif"
        letterSpacing="1.4"
        transform="rotate(90 344 107)"
      >
        H: {height}
      </text>

      {/* Depth label (top-left) */}
      <text
        x="65"
        y="34"
        fill="#684B38"
        stroke="none"
        fontSize="10.5"
        fontFamily="Inter, sans-serif"
        letterSpacing="1.5"
      >
        DEPTH: {depth}
      </text>
    </svg>
  )
}

export function ProductDimensions({ dimensions, silhouette }) {
  const specs = [
    { label: 'Width', value: dimensions.width },
    { label: 'Height', value: dimensions.height },
    { label: 'Depth', value: dimensions.depth },
    { label: 'Weight', value: dimensions.weight },
  ]

  return (
    <section className="bg-beige/35 py-16 sm:py-20 lg:py-24">
      <Container>
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <AnimatedSection className="lg:col-span-5">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
              Proportions
            </p>
            <h2 className="mt-3 font-serif text-[2.1rem] font-normal text-charcoal sm:text-[2.5rem]">
              Dimensions &amp; Scale
            </h2>
            <p className="mt-3 font-sans text-[13.5px] leading-relaxed text-charcoal/72">
              Measured carefully to ensure a calm, balanced fit within your
              architecture and entry clearance.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="border border-charcoal/12 bg-cream px-5 py-4"
                >
                  <p className="font-sans text-[10.5px] uppercase tracking-[0.2em] text-walnut">
                    {spec.label}
                  </p>
                  <p className="mt-1.5 font-serif text-[1.45rem] text-charcoal">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>
          </AnimatedSection>

          <AnimatedSection
            delay={0.1}
            className="flex items-center justify-center border border-charcoal/12 bg-cream p-8 sm:p-12 lg:col-span-7"
          >
            <DimensionBlueprint
              silhouette={silhouette}
              width={dimensions.width}
              height={dimensions.height}
              depth={dimensions.depth}
            />
          </AnimatedSection>
        </div>
      </Container>
    </section>
  )
}
