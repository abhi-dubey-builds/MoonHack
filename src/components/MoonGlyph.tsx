import moonOne from '../assets/moon-1.png'
import moonTwo from '../assets/moon-2.png'

interface MoonGlyphProps {
  variant: 'first' | 'second'
}

export function MoonGlyph({ variant }: MoonGlyphProps) {
  const isFirst = variant === 'first'

  return (
    <span className={`hero-moon hero-moon--${variant}`} aria-hidden="true">
      <img
        src={isFirst ? moonOne : moonTwo}
        alt=""
        className="hero-moon-img"
        draggable={false}
      />
      <span className="hero-moon-shading" />
    </span>
  )
}
