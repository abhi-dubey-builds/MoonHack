import { useEffect, useRef } from 'react'

interface Star {
  x: number
  y: number
  radius: number
  baseAlpha: number
  twinkleAmp: number
  twinkleSpeed: number
  phase: number
  color: string
  tier: 'small' | 'medium' | 'bright'
  // Independent glint timing for crisp periodic star glints
  canGlint: boolean
  glintStart: number
  glintDuration: number
  glintInterval: number
  glintStrength: number
}

const STAR_COLORS = [
  '255, 255, 255',
  '242, 246, 255',
  '222, 234, 255',
  '245, 241, 255',
  '255, 246, 228',
]

function createStars(width: number, height: number): Star[] {
  const area = width * height
  const count = Math.min(440, Math.max(140, Math.round(area / 3800)))
  const stars: Star[] = []

  for (let i = 0; i < count; i += 1) {
    const roll = Math.random()
    let radius: number
    let baseAlpha: number
    let tier: Star['tier']
    let canGlint: boolean

    if (roll < 0.7) {
      tier = 'small'
      radius = 0.45 + Math.random() * 0.52
      baseAlpha = 0.24 + Math.random() * 0.36
      canGlint = Math.random() < 0.08
    } else if (roll < 0.92) {
      tier = 'medium'
      radius = 0.92 + Math.random() * 0.58
      baseAlpha = 0.44 + Math.random() * 0.32
      canGlint = Math.random() < 0.38
    } else {
      tier = 'bright'
      radius = 1.4 + Math.random() * 0.65
      baseAlpha = 0.66 + Math.random() * 0.24
      canGlint = true
    }

    const twinkleAmp = Math.min(baseAlpha * 0.65, 0.12 + Math.random() * 0.24)
    const color = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)]
    const glintInterval =
      tier === 'bright'
        ? 3.2 + Math.random() * 5.2
        : 5.0 + Math.random() * 8.5

    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius,
      baseAlpha,
      twinkleAmp,
      twinkleSpeed: 0.38 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      color,
      tier,
      canGlint,
      glintStart: Math.random() * glintInterval,
      glintDuration: 0.75 + Math.random() * 0.95,
      glintInterval,
      glintStrength:
        tier === 'bright'
          ? 0.75 + Math.random() * 0.25
          : 0.45 + Math.random() * 0.35,
    })
  }

  return stars
}

function drawSpike(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  color: string,
  alpha: number,
) {
  const dx = Math.cos(angle) * length
  const dy = Math.sin(angle) * length
  const grad = ctx.createLinearGradient(x - dx, y - dy, x + dx, y + dy)
  grad.addColorStop(0, `rgba(${color}, 0)`)
  grad.addColorStop(0.38, `rgba(${color}, ${alpha * 0.32})`)
  grad.addColorStop(0.5, `rgba(255, 255, 255, ${alpha})`)
  grad.addColorStop(0.62, `rgba(${color}, ${alpha * 0.32})`)
  grad.addColorStop(1, `rgba(${color}, 0)`)

  ctx.strokeStyle = grad
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x - dx, y - dy)
  ctx.lineTo(x + dx, y + dy)
  ctx.stroke()
}

export function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let stars: Star[] = []
    let frameId = 0

    const draw = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < stars.length; i += 1) {
        const star = stars[i]
        const wave = motionQuery.matches
          ? 0
          : Math.sin(timeSec * star.twinkleSpeed + star.phase)

        // Compute smooth periodic glint pulse (0..1) with a crisp bright peak
        let glint = 0
        if (star.canGlint) {
          if (motionQuery.matches) {
            glint = star.tier === 'bright' ? 0.35 : 0
          } else {
            const cycleTime = (timeSec + star.glintStart) % star.glintInterval
            if (cycleTime < star.glintDuration) {
              const p = cycleTime / star.glintDuration
              const bell = Math.sin(p * Math.PI)
              // Sharpen the peak slightly so it feels like a real glint
              glint = bell * bell * (0.4 + 0.6 * bell) * star.glintStrength
            }
          }
        }

        const alpha = Math.max(
          0.08,
          Math.min(1, star.baseAlpha + wave * star.twinkleAmp + glint * 0.65),
        )

        // Ambient halo on brighter stars or during a glint
        if (star.tier === 'bright' || glint > 0.08) {
          const haloRadius = star.radius * (3.6 + glint * 5.8)
          const haloAlpha = Math.min(0.75, alpha * 0.35 + glint * 0.38)
          const glow = ctx.createRadialGradient(
            star.x,
            star.y,
            0,
            star.x,
            star.y,
            haloRadius,
          )
          glow.addColorStop(0, `rgba(255, 255, 255, ${haloAlpha})`)
          glow.addColorStop(0.28, `rgba(${star.color}, ${haloAlpha * 0.42})`)
          glow.addColorStop(1, `rgba(${star.color}, 0)`)
          ctx.fillStyle = glow
          ctx.beginPath()
          ctx.arc(star.x, star.y, haloRadius, 0, Math.PI * 2)
          ctx.fill()
        }

        // Star core
        const coreRadius = star.radius * (1 + glint * 0.35)
        ctx.fillStyle =
          glint > 0.35
            ? `rgba(255, 255, 255, ${alpha})`
            : `rgba(${star.color}, ${alpha})`
        ctx.beginPath()
        ctx.arc(star.x, star.y, coreRadius, 0, Math.PI * 2)
        ctx.fill()

        // Tapered 4-point glint spikes (faint baseline on bright stars, crisp flash on glint)
        const baseSpike = star.tier === 'bright' ? 0.24 : 0
        const spikeIntensity = Math.min(1, baseSpike + glint)
        if (spikeIntensity > 0.05) {
          const spikeLen =
            star.radius *
            (star.tier === 'bright' ? 4.2 + glint * 7.8 : 2.8 + glint * 6.8)
          const spikeWidth = 0.6 + glint * 0.65
          const spikeAlpha = Math.min(0.92, spikeIntensity * 0.88)

          drawSpike(ctx, star.x, star.y, 0, spikeLen, spikeWidth, star.color, spikeAlpha)
          drawSpike(
            ctx,
            star.x,
            star.y,
            Math.PI / 2,
            spikeLen * 0.92,
            spikeWidth,
            star.color,
            spikeAlpha,
          )

          // Subtle diagonal secondary flare on strong glints
          if (glint > 0.28) {
            const diagLen = spikeLen * 0.46
            const diagAlpha = (glint - 0.25) * 0.68
            drawSpike(
              ctx,
              star.x,
              star.y,
              Math.PI / 4,
              diagLen,
              0.55,
              star.color,
              diagAlpha,
            )
            drawSpike(
              ctx,
              star.x,
              star.y,
              -Math.PI / 4,
              diagLen,
              0.55,
              star.color,
              diagAlpha,
            )
          }
        }
      }
    }

    const resize = () => {
      const parent = canvas.parentElement
      width = parent ? parent.clientWidth : window.innerWidth
      height = parent ? parent.clientHeight : window.innerHeight

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      stars = createStars(width, height)
      draw(performance.now() * 0.001)
    }

    const animate = (now: number) => {
      draw(now * 0.001)
      frameId = window.requestAnimationFrame(animate)
    }

    const startOrStop = () => {
      window.cancelAnimationFrame(frameId)
      if (motionQuery.matches) {
        draw(0)
      } else {
        frameId = window.requestAnimationFrame(animate)
      }
    }

    resize()
    startOrStop()

    window.addEventListener('resize', resize)
    motionQuery.addEventListener('change', startOrStop)

    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      motionQuery.removeEventListener('change', startOrStop)
    }
  }, [])

  return <canvas ref={canvasRef} className="hero-starfield" aria-hidden="true" />
}
