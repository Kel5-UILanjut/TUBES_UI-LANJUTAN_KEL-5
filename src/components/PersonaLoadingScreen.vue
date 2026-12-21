<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const emit = defineEmits(['done'])

const isVisible = ref(true)
const isLeaving = ref(false)
const progress = ref(0)

// Exact X bounds of the 7 letters ("LOAdiNg") inside viewBox="0 0 292.2 116.0"
const LETTERS_MIN_X = 24.4
const LETTERS_MAX_X = 267.6
const LETTERS_WIDTH = LETTERS_MAX_X - LETTERS_MIN_X

const WHITE_STICKER_PATH =
  'M20.0,110.1L13.5,109.6L12.1,107.5L5.9,35.5L8.2,30.4L57.0,25.6L61.2,27.6L97.8,28.4L99.8,40.6L116.5,39.6L118.4,37.0L119.1,15.8L122.0,5.9L177.5,12.9L179.2,21.1L234.0,17.4L237.5,26.1L277.0,29.4L286.1,32.0L282.4,97.0L283.6,101.5L281.0,105.4L220.0,100.1L218.1,98.2L218.5,89.4L201.8,90.9L200.0,103.6L156.0,102.6L151.4,99.8L151.6,82.5L143.0,81.1L142.0,94.4L86.5,99.4L83.5,95.6L67.2,95.6L68.0,105.4Z'

const INNER_BLACK_PATH =
  'M22.8,100.4L21.1,99.5L18.4,59.8L16.4,48.0L16.1,41.0L17.5,38.6L51.2,35.9L53.5,44.9L53.9,37.8L57.0,36.6L87.2,37.1L90.4,39.0L91.0,50.4L121.8,48.9L127.1,47.5L128.9,17.0L131.2,16.6L168.2,21.1L168.8,40.6L182.8,41.6L183.6,39.8L182.1,30.8L183.2,29.9L225.8,26.9L227.6,28.5L229.1,45.0L230.2,45.9L231.6,43.0L232.0,34.6L276.6,39.5L274.1,89.5L273.4,94.5L270.8,95.4L229.8,91.4L228.4,88.8L228.0,79.6L193.2,81.6L191.6,83.0L191.8,93.9L162.5,93.4L161.1,92.2L161.4,78.0L159.8,73.4L133.8,70.6L131.9,72.2L133.4,85.2L132.5,86.1L93.8,88.9L92.1,74.8L90.5,72.9L90.5,86.9L56.8,85.9L57.0,96.9Z'

const LETTERS_PATH =
  'M154.8,65.9L149.8,65.6L147.1,62.5L146.6,60.2L147.6,54.8L147.1,51.2L148.1,50.0L148.6,44.2L148.1,39.2L149.4,36.2L149.1,28.8L148.5,27.9L144.8,27.6L144.6,27.0L159.8,24.6L160.4,25.2L159.6,26.2L159.1,31.8L159.6,35.8L158.9,37.0L158.4,42.0L158.9,46.0L157.9,48.0L157.4,53.2L157.9,57.2L157.1,58.2L157.1,63.0L159.0,63.9L159.4,64.8Z M197.8,75.9L189.9,75.2L193.5,73.6L194.9,72.0L194.1,55.5L193.1,54.0L193.6,51.0L193.1,44.2L192.1,42.0L189.8,39.6L187.2,39.6L186.9,38.0L187.5,37.4L192.5,37.6L196.5,37.4L198.2,36.4L200.0,36.6L220.0,57.4L220.4,52.5L220.1,49.0L219.1,47.2L219.6,45.8L219.1,40.5L217.5,37.4L214.2,36.6L213.9,36.0L217.5,35.6L218.8,34.6L225.5,34.9L225.8,36.1L223.0,36.6L221.4,39.0L221.9,45.8L222.6,47.0L222.4,53.8L223.4,57.5L223.4,66.0L224.4,67.5L224.1,73.2L223.0,73.6L219.8,70.6L205.1,54.8L196.5,46.1L195.5,45.9L195.1,47.5L195.6,53.5L196.4,54.8L196.4,64.0L197.4,65.8L197.1,69.8L199.0,72.9L203.1,74.0L202.2,74.9L199.5,74.9Z M140.8,64.6L136.0,64.4L133.0,63.1L130.9,61.0L131.1,60.0L129.4,57.5L129.4,47.5L131.9,43.5L131.9,42.0L134.5,39.4L141.8,37.4L142.5,36.6L145.8,36.4L146.6,37.8L143.2,37.9L140.4,43.5L140.6,45.8L139.4,50.5L139.9,60.2L141.8,62.4L144.4,62.0L143.5,63.6Z M68.8,82.1L67.5,82.1L61.5,79.1L59.6,75.2L58.1,71.0L59.4,56.0L60.9,50.0L62.6,45.8L63.8,44.6L67.8,42.6L76.5,42.9L81.0,44.6L84.1,47.8L84.9,51.5L85.9,53.0L85.4,55.0L85.9,62.0L84.9,64.2L84.9,69.2L84.1,70.0L83.1,76.2L81.4,77.8L80.8,79.6L77.0,81.4Z M261.5,84.9L255.2,84.4L252.5,84.9L250.5,83.9L246.2,83.6L241.2,83.9L239.8,83.1L235.5,82.9L234.4,82.0L234.4,79.0L235.5,75.9L240.8,76.4L244.8,75.9L245.5,76.6L248.0,76.9L250.4,76.2L249.8,75.4L246.5,75.6L243.6,73.0L242.0,69.6L238.5,69.4L235.4,65.5L236.6,57.2L236.1,53.2L237.8,50.6L240.5,48.9L251.8,50.4L252.9,49.2L252.6,46.5L254.8,44.6L265.5,44.6L267.1,46.0L267.4,47.8L266.2,49.6L257.0,49.4L255.1,50.0L255.8,50.6L261.5,51.4L262.8,50.9L265.6,53.2L266.4,54.8L266.9,59.0L265.9,60.2L265.4,66.0L265.9,68.2L262.8,71.4L256.0,70.9L253.6,72.0L254.8,72.6L261.0,72.6L263.0,73.9L264.9,76.2L265.1,78.0L264.1,79.0L263.9,82.0Z M30.2,88.6L29.0,88.6L27.4,87.2L27.6,85.2L29.8,84.9L31.1,83.5L31.1,81.0L30.1,79.8L30.6,77.2L30.1,70.0L29.1,68.8L29.9,67.2L29.1,60.0L28.1,59.0L28.9,56.0L28.4,51.2L27.5,50.4L24.8,50.1L24.4,48.0L32.5,46.4L36.0,46.6L37.1,47.5L37.1,48.5L36.0,49.6L34.0,49.9L33.4,51.2L34.4,54.8L34.4,63.0L35.4,64.8L35.1,70.0L35.4,74.2L36.1,75.2L36.1,82.2L37.2,83.6L43.8,82.6L44.9,78.2L44.4,75.0L46.5,72.6L47.1,73.2L46.6,74.5L47.1,85.8L46.0,86.6L42.8,86.6L41.0,87.6L38.8,87.1L31.5,87.6Z M177.5,53.6L172.8,53.4L171.4,52.2L171.5,46.6L177.5,46.4L178.4,47.0L178.6,52.0Z M72.6,76.0L74.9,74.2L76.1,70.8L76.6,67.5L76.1,64.8L76.9,63.8L77.4,59.2L77.1,51.5L76.6,50.2L74.5,48.6L70.8,48.9L69.1,50.5L68.4,52.0L68.6,54.0L67.6,55.8L67.9,60.2L67.1,61.0L66.9,63.5L66.9,72.2L67.9,74.8L69.2,75.9Z M101.5,81.4L94.1,80.8L94.1,78.0L95.1,77.2L96.6,72.5L98.1,70.2L98.6,67.2L101.1,63.5L101.4,61.0L105.2,54.9L114.2,53.6L118.1,58.2L118.9,60.2L120.1,61.0L120.1,62.2L121.9,64.0L123.9,68.0L125.4,69.2L125.4,70.5L127.1,71.8L127.4,73.2L128.9,74.5L130.9,78.0L122.2,78.6L118.8,74.6L104.8,75.6L103.1,76.8Z M251.1,66.0L251.9,58.2L250.8,55.9L250.1,65.8Z M177.8,87.6L172.8,87.6L171.4,86.2L171.4,59.2L173.0,57.9L178.0,57.9L178.6,59.2L178.6,86.8Z M110.1,69.8L113.0,69.6L114.9,67.8L110.5,61.1L108.9,63.2L108.1,66.5L106.6,68.8L106.8,69.9Z M250.4,71.8L252.1,71.0L248.1,71.0L248.8,71.9Z'

const clipWidth = computed(() => {
  const clamped = Math.max(0, Math.min(100, progress.value))
  return (clamped / 100) * LETTERS_WIDTH
})

let rafId = null
let holdTimer = null
let exitTimer = null
let safetyTimer = null
let isPageLoaded = false
let previousHtmlOverflow = ''
let loadHandler = null

function unlockScroll() {
  if (typeof document !== 'undefined') {
    document.documentElement.style.overflow = previousHtmlOverflow
  }
}

function finishLoading() {
  if (isLeaving.value) return
  progress.value = 100

  holdTimer = window.setTimeout(() => {
    isLeaving.value = true
    unlockScroll()
    exitTimer = window.setTimeout(() => {
      isVisible.value = false
      emit('done')
    }, 360)
  }, 220)
}

onMounted(() => {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    isVisible.value = false
    return
  }

  previousHtmlOverflow = document.documentElement.style.overflow
  document.documentElement.style.overflow = 'hidden'

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const minFillDuration = prefersReducedMotion ? 500 : 1580
  const maxWaitMs = 4500

  isPageLoaded = document.readyState === 'complete'
  if (!isPageLoaded) {
    loadHandler = () => {
      isPageLoaded = true
    }
    window.addEventListener('load', loadHandler, { once: true })
  }

  safetyTimer = window.setTimeout(() => {
    isPageLoaded = true
  }, maxWaitMs)

  const startTime = performance.now()
  let completionStartTime = null
  let progressAtLoadComplete = 0

  const step = (now) => {
    const elapsed = now - startTime

    if (!isPageLoaded) {
      // Smoothly advance up to 88% while waiting for the page to finish loading
      const t = Math.min(elapsed / (minFillDuration * 1.15), 1)
      const eased = 1 - Math.pow(1 - t, 2.2)
      progress.value = Math.min(88, eased * 88)
      rafId = window.requestAnimationFrame(step)
      return
    }

    if (elapsed < minFillDuration) {
      // Smooth left-to-right fill across "L O A d i N g"
      const t = elapsed / minFillDuration
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      progress.value = Math.max(progress.value, eased * 100)
      rafId = window.requestAnimationFrame(step)
      return
    }

    // If page finished loading after minFillDuration, smoothly finish the remaining tail
    if (progress.value < 99.5) {
      if (completionStartTime === null) {
        completionStartTime = now
        progressAtLoadComplete = progress.value
      }
      const tailT = Math.min((now - completionStartTime) / 260, 1)
      const easedTail = 1 - Math.pow(1 - tailT, 2)
      progress.value = progressAtLoadComplete + (100 - progressAtLoadComplete) * easedTail
      if (tailT < 1) {
        rafId = window.requestAnimationFrame(step)
        return
      }
    }

    finishLoading()
  }

  rafId = window.requestAnimationFrame(step)
})

onBeforeUnmount(() => {
  if (rafId && typeof window !== 'undefined') window.cancelAnimationFrame(rafId)
  if (holdTimer && typeof window !== 'undefined') window.clearTimeout(holdTimer)
  if (exitTimer && typeof window !== 'undefined') window.clearTimeout(exitTimer)
  if (safetyTimer && typeof window !== 'undefined') window.clearTimeout(safetyTimer)
  if (loadHandler && typeof window !== 'undefined') {
    window.removeEventListener('load', loadHandler)
  }
  unlockScroll()
})
</script>

<template>
  <div
    v-if="isVisible"
    role="status"
    aria-live="polite"
    aria-label="Memuat website"
    class="p5-loading-screen fixed inset-0 z-[9990] flex items-center justify-center bg-black select-none transition-opacity ease-out"
    :class="isLeaving ? 'opacity-0 pointer-events-none' : 'opacity-100'"
  >
    <div
      class="p5-loading-logo w-[260px] sm:w-[360px] md:w-[440px] max-w-[84vw] transition-transform ease-out"
      :class="isLeaving ? 'scale-105' : 'scale-100'"
    >
      <svg
        viewBox="0 0 292.2 116.0"
        class="block h-auto w-full overflow-visible"
        role="img"
        aria-label="Loading"
      >
        <defs>
          <path id="p5-loading-letters-path" fill-rule="evenodd" :d="LETTERS_PATH" />
          <clipPath id="p5-loading-red-clip">
            <rect :x="LETTERS_MIN_X" y="0" :width="clipWidth" height="116" />
          </clipPath>
        </defs>

        <!-- 3-Frame Classic Comic "POW!" Tilted Hit + Per-Frame Impact Shake -->
        <g class="p5-pow-frames">
          <g class="p5-pow-shake">
            <!-- Layer 1: Persona 5 Jagged White Outer Sticker Silhouette -->
            <path :d="WHITE_STICKER_PATH" fill="#FFFFFF" fill-rule="evenodd" />

            <!-- Layer 2: Staggered Black Ransom-Note Cutout Boxes -->
            <path :d="INNER_BLACK_PATH" fill="#050505" fill-rule="evenodd" />

            <!-- Layer 3: Base White Letters (L O A d i N g) -->
            <use href="#p5-loading-letters-path" fill="#FFFFFF" />

            <!-- Layer 4: Persona 5 Red Left-to-Right Fill Overlay -->
            <use
              href="#p5-loading-letters-path"
              fill="#E60012"
              clip-path="url(#p5-loading-red-clip)"
            />
          </g>
        </g>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.p5-loading-screen,
.p5-loading-logo {
  transition-duration: 360ms;
}

/* 3 Distinct Tilted Comic "POW!" Frames (0.62s per frame = 1.86s cycle) */
.p5-pow-frames {
  transform-box: view-box;
  transform-origin: 146.1px 60px;
  animation: p5PowThreeFrames 1.86s steps(1, end) infinite;
  will-change: transform;
}

/* Crunchy Cel-Animated Impact Punch + Shake Fired on Every Single Frame (0.62s) */
.p5-pow-shake {
  transform-box: view-box;
  transform-origin: 146.1px 60px;
  animation: p5PowImpactShake 0.62s steps(1, end) infinite;
  will-change: transform;
}

@keyframes p5PowThreeFrames {
  0% {
    /* Frame 1: Hard Tilt Left */
    transform: rotate(-7.5deg) scale(1);
  }
  33.333% {
    /* Frame 2: Hard Tilt Right */
    transform: rotate(7.5deg) scale(1.02);
  }
  66.666% {
    /* Frame 3: Dynamic Hero Tilt */
    transform: rotate(-4deg) scale(1.05);
  }
  100% {
    transform: rotate(-7.5deg) scale(1);
  }
}

@keyframes p5PowImpactShake {
  0% {
    transform: translate(0, 0) scale(1.16);
  }
  7% {
    transform: translate(-7px, -4px) scale(1.08);
  }
  14% {
    transform: translate(7px, 4px) scale(1.04);
  }
  21% {
    transform: translate(-5px, 3px) scale(1.02);
  }
  28% {
    transform: translate(5px, -3px) scale(1.01);
  }
  35% {
    transform: translate(-3px, -2px) scale(1);
  }
  42% {
    transform: translate(3px, 2px) scale(1);
  }
  49% {
    transform: translate(-1.5px, 1px) scale(1);
  }
  56%,
  100% {
    transform: translate(0, 0) scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .p5-loading-screen,
  .p5-loading-logo {
    transition-duration: 180ms;
  }

  .p5-pow-frames,
  .p5-pow-shake {
    animation: none !important;
  }
}
</style>
