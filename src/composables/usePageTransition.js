import { ref } from 'vue'

const SWIPE_COVER_MS = 360
const SWIPE_TOTAL_MS = 900

export const isPageSwiping = ref(false)
export const pageSwipeDirection = ref('ltr')
export const pageSwipeKey = ref(0)

let coverTimer = null
let endTimer = null
let pendingDoneCallback = null

function clearActiveTimers() {
  if (typeof window === 'undefined') return
  if (coverTimer) {
    window.clearTimeout(coverTimer)
    coverTimer = null
  }
  if (endTimer) {
    window.clearTimeout(endTimer)
    endTimer = null
  }
}

function flushPendingNavigation() {
  if (typeof pendingDoneCallback === 'function') {
    const cb = pendingDoneCallback
    pendingDoneCallback = null
    cb()
  }
}

/**
 * Triggers the 2-layer Persona 5 horizontal swipe curtain during route transitions.
 * Fires `onCovered` once the red and black blades fully cover the viewport.
 */
export function triggerPageSwipe(direction, onCovered) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    if (typeof onCovered === 'function') onCovered()
    return
  }

  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion) {
    clearActiveTimers()
    flushPendingNavigation()
    isPageSwiping.value = false
    if (typeof onCovered === 'function') onCovered()
    return
  }

  // Ensure an interrupted navigation does not leave the router guard unresolved
  clearActiveTimers()
  flushPendingNavigation()

  pageSwipeDirection.value = direction === 'rtl' ? 'rtl' : 'ltr'
  pageSwipeKey.value += 1
  isPageSwiping.value = true
  pendingDoneCallback = typeof onCovered === 'function' ? onCovered : null

  coverTimer = window.setTimeout(() => {
    coverTimer = null
    flushPendingNavigation()
  }, SWIPE_COVER_MS)

  endTimer = window.setTimeout(() => {
    endTimer = null
    isPageSwiping.value = false
  }, SWIPE_TOTAL_MS)
}
