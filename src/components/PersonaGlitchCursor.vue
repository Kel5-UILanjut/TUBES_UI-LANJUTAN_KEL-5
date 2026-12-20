<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const isEnabled = ref(false)
const isVisible = ref(false)
const isHoveringInteractive = ref(false)
const isPressed = ref(false)
const cursorRef = ref(null)

let targetX = -100
let targetY = -100
let rafId = null
let pressTimer = null
let pointerMedia = null

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, select, textarea, label, [tabindex]:not([tabindex="-1"])'

function updateCursorTransform() {
  rafId = null
  if (cursorRef.value) {
    cursorRef.value.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`
  }
}

function schedulePositionUpdate(x, y) {
  targetX = x
  targetY = y
  if (!rafId && typeof window !== 'undefined') {
    rafId = window.requestAnimationFrame(updateCursorTransform)
  }
}

function handleMouseMove(event) {
  if (!isEnabled.value) return
  if (!isVisible.value) {
    isVisible.value = true
  }
  schedulePositionUpdate(event.clientX, event.clientY)

  const target = event.target
  isHoveringInteractive.value = Boolean(
    target instanceof Element && target.closest(INTERACTIVE_SELECTOR)
  )
}

function handleMouseDown() {
  if (!isEnabled.value) return
  isPressed.value = true
  if (pressTimer) window.clearTimeout(pressTimer)
  pressTimer = window.setTimeout(() => {
    isPressed.value = false
  }, 180)
}

function handleMouseUp() {
  isPressed.value = false
}

function handleMouseLeave() {
  isVisible.value = false
}

function handlePointerCapabilityChange(e) {
  const fine = e.matches
  isEnabled.value = fine
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('has-custom-cursor', fine)
  }
  if (!fine) {
    isVisible.value = false
  }
}

onMounted(() => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  pointerMedia = window.matchMedia('(hover: hover) and (pointer: fine)')
  handlePointerCapabilityChange(pointerMedia)
  pointerMedia.addEventListener('change', handlePointerCapabilityChange)

  window.addEventListener('mousemove', handleMouseMove, { passive: true })
  window.addEventListener('mousedown', handleMouseDown, { passive: true })
  window.addEventListener('mouseup', handleMouseUp, { passive: true })
  document.addEventListener('mouseleave', handleMouseLeave)
})

onBeforeUnmount(() => {
  if (rafId && typeof window !== 'undefined') {
    window.cancelAnimationFrame(rafId)
  }
  if (pressTimer && typeof window !== 'undefined') {
    window.clearTimeout(pressTimer)
  }
  if (pointerMedia) {
    pointerMedia.removeEventListener('change', handlePointerCapabilityChange)
  }
  if (typeof window !== 'undefined') {
    window.removeEventListener('mousemove', handleMouseMove)
    window.removeEventListener('mousedown', handleMouseDown)
    window.removeEventListener('mouseup', handleMouseUp)
  }
  if (typeof document !== 'undefined') {
    document.removeEventListener('mouseleave', handleMouseLeave)
    document.documentElement.classList.remove('has-custom-cursor')
  }
})
</script>

<template>
  <div
    v-if="isEnabled"
    ref="cursorRef"
    aria-hidden="true"
    class="p5-custom-cursor pointer-events-none fixed left-0 top-0 z-[9999] transition-opacity duration-150"
    :class="[
      isVisible ? 'opacity-100' : 'opacity-0',
      { 'is-hovering': isHoveringInteractive, 'is-pressed': isPressed }
    ]"
  >
    <div class="p5-cursor-inner relative h-9 w-8 origin-top-left">
      <!-- Spider-Verse Glitch Echo A (Bright Crimson Slice) -->
      <svg
        viewBox="0 0 32 38"
        class="p5-cursor-glitch-a pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path
          d="M 2,2 L 2,27 L 8.5,21 L 13.5,32 L 18,30 L 13,19.5 L 21,18.5 Z"
          fill="#ff2e4c"
          stroke="#ffffff"
          stroke-width="1.4"
          stroke-linejoin="miter"
        />
      </svg>

      <!-- Spider-Verse Glitch Echo B (Deep Crimson Slice) -->
      <svg
        viewBox="0 0 32 38"
        class="p5-cursor-glitch-b pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path
          d="M 2,2 L 2,27 L 8.5,21 L 13.5,32 L 18,30 L 13,19.5 L 21,18.5 Z"
          fill="#9e000e"
          stroke="#ff6b7d"
          stroke-width="1.5"
          stroke-linejoin="miter"
        />
      </svg>

      <!-- Subtle Glitch Sparks -->
      <svg
        viewBox="0 0 32 38"
        class="p5-cursor-sparks pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <rect x="20" y="9" width="7" height="2" fill="#ff2e4c" />
        <rect x="-3" y="18" width="6" height="2" fill="#ffffff" />
        <polygon points="21,25 27,28 20,30" fill="#E60012" />
      </svg>

      <!-- Classic Standard Pointer Arrow in Persona 5 Red (Hotspot at 2,2) -->
      <svg
        viewBox="0 0 32 38"
        class="p5-cursor-main relative h-full w-full overflow-visible"
      >
        <!-- Hard Black Comic Offset Shadow -->
        <path
          d="M 3.8,3.8 L 3.8,28.8 L 10.3,22.8 L 15.3,33.8 L 19.8,31.8 L 14.8,21.3 L 22.8,20.3 Z"
          fill="#050505"
        />
        <!-- Crisp White Sticker Edge -->
        <path
          d="M 2,2 L 2,27 L 8.5,21 L 13.5,32 L 18,30 L 13,19.5 L 21,18.5 Z"
          fill="#E60012"
          stroke="#ffffff"
          stroke-width="3.6"
          stroke-linejoin="miter"
          paint-order="stroke fill"
        />
        <!-- Bold Black Ink Outline + Primary Persona Red Fill -->
        <path
          d="M 2,2 L 2,27 L 8.5,21 L 13.5,32 L 18,30 L 13,19.5 L 21,18.5 Z"
          fill="#E60012"
          stroke="#050505"
          stroke-width="1.8"
          stroke-linejoin="miter"
        />
        <!-- Subtle Highlight Accent -->
        <polygon points="4,5.5 4,19 9.5,14.5 16.5,16.5" fill="#ff475b" opacity="0.65" />
      </svg>
    </div>
  </div>
</template>
