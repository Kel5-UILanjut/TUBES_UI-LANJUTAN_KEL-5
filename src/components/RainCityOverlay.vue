<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const canvasRef = ref(null)
let animationFrameId = null
let resizeObserver = null
let mediaQuery = null
let handleMotionChange = null

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas || typeof window === 'undefined') return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let width = 0
  let height = 0
  let drops = []
  let splashes = []

  const buildDrops = () => {
    const count = Math.min(180, Math.max(70, Math.floor((width * height) / 14500)))
    drops = Array.from({ length: count }, (_, idx) => {
      const foreground = idx % 3 === 0
      return {
        x: Math.random() * (width + 180) - 90,
        y: Math.random() * height,
        length: foreground ? 24 + Math.random() * 26 : 12 + Math.random() * 14,
        speed: foreground ? 13 + Math.random() * 7 : 7 + Math.random() * 4,
        drift: foreground ? -2.2 : -1.1,
        alpha: foreground ? 0.24 + Math.random() * 0.22 : 0.08 + Math.random() * 0.11,
        lineWidth: foreground ? 1.25 : 0.75
      }
    })
  }

  const resize = () => {
    const rect = canvas.parentElement?.getBoundingClientRect()
    width = Math.max(320, Math.floor(rect?.width || window.innerWidth))
    height = Math.max(320, Math.floor(rect?.height || window.innerHeight))
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    buildDrops()
  }

  const drawFrame = (animate) => {
    ctx.clearRect(0, 0, width, height)
    ctx.lineCap = 'round'

    for (const drop of drops) {
      ctx.beginPath()
      ctx.strokeStyle = `rgba(240, 244, 248, ${drop.alpha})`
      ctx.lineWidth = drop.lineWidth
      ctx.moveTo(drop.x, drop.y)
      ctx.lineTo(drop.x + drop.drift * (drop.length / 10), drop.y + drop.length)
      ctx.stroke()

      if (animate) {
        drop.x += drop.drift
        drop.y += drop.speed
        if (drop.y > height + 30) {
          if (Math.random() < 0.22 && splashes.length < 30) {
            splashes.push({
              x: drop.x,
              y: height - 8 - Math.random() * 28,
              radius: 1,
              maxRadius: 8 + Math.random() * 10,
              alpha: 0.24
            })
          }
          drop.y = -drop.length - Math.random() * 60
          drop.x = Math.random() * (width + 180) - 60
        }
      }
    }

    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i]
      ctx.beginPath()
      ctx.ellipse(s.x, s.y, s.radius * 1.8, s.radius * 0.45, 0, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(255, 255, 255, ${s.alpha})`
      ctx.lineWidth = 0.8
      ctx.stroke()

      if (animate) {
        s.radius += 0.45
        s.alpha -= 0.012
        if (s.alpha <= 0 || s.radius >= s.maxRadius) {
          splashes.splice(i, 1)
        }
      }
    }
  }

  const loop = () => {
    if (mediaQuery?.matches) {
      drawFrame(false)
      animationFrameId = null
      return
    }
    drawFrame(true)
    animationFrameId = window.requestAnimationFrame(loop)
  }

  resize()
  if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
    resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas.parentElement)
  } else {
    window.addEventListener('resize', resize)
  }

  handleMotionChange = () => {
    if (animationFrameId) {
      window.cancelAnimationFrame(animationFrameId)
      animationFrameId = null
    }
    loop()
  }
  mediaQuery.addEventListener('change', handleMotionChange)
  loop()
})

onBeforeUnmount(() => {
  if (animationFrameId) {
    window.cancelAnimationFrame(animationFrameId)
  }
  if (resizeObserver) {
    resizeObserver.disconnect()
  } else if (typeof window !== 'undefined') {
    window.removeEventListener('resize', resize)
  }
  if (mediaQuery && handleMotionChange) {
    mediaQuery.removeEventListener('change', handleMotionChange)
  }
})
</script>

<template>
  <canvas
    ref="canvasRef"
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 h-full w-full"
  />
</template>
