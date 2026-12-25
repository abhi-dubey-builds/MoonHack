import { MoonGlyph } from './MoonGlyph'
import { Starfield } from './Starfield'
import './Hero.css'

export function Hero() {
  return (
    <section className="hero" aria-label="Moon Hack 2027">
      <div className="hero-nebula" aria-hidden="true" />
      <Starfield />

      <div className="hero-content">
        <h1 className="hero-title" aria-label="Moon Hack 2027">
          <span className="hero-line hero-line--main" aria-hidden="true">
            <span className="hero-word-moon">
              <span className="hero-letter">M</span>
              <span className="hero-moons">
                <MoonGlyph variant="first" />
                <MoonGlyph variant="second" />
              </span>
              <span className="hero-letter">N</span>
            </span>
            <span className="hero-word-hack">HACK</span>
          </span>
          <span className="hero-line hero-line--year" aria-hidden="true">
            2027
          </span>
        </h1>
      </div>
    </section>
  )
}
