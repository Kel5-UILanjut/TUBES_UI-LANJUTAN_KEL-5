<script setup>
import { isPageSwiping, pageSwipeDirection, pageSwipeKey } from '@/composables/usePageTransition'
</script>

<template>
  <!-- 2-Layer Persona Asymmetric Red & Black Horizontal Page Swipe Overlay -->
  <Teleport to="body">
    <div
      v-if="isPageSwiping"
      :key="pageSwipeKey"
      aria-hidden="true"
      class="pointer-events-none fixed inset-0 z-[75] overflow-hidden"
    >
      <!-- Layer 1: Asymmetric Slanted Red Wedge (Crisp Halftone + White Ink Border) -->
      <div
        class="fixed inset-y-0 h-full"
        :class="
          pageSwipeDirection === 'rtl'
            ? 'p5-route-swipe-red--rtl'
            : 'p5-route-swipe-red--ltr'
        "
      >
        <div class="p5-route-red-clip relative h-full w-full bg-[#E60012]">
          <div class="persona-dots absolute inset-0 opacity-45" />
          <div class="p5-route-red-streak absolute inset-0 bg-[#9e000e]/40" />
        </div>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          class="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <polygon
            points="10,-2 100,-2 90,102 0,102"
            fill="none"
            stroke="#ffffff"
            stroke-width="3"
            vector-effect="non-scaling-stroke"
          />
        </svg>
      </div>

      <!-- Layer 2: Asymmetric Counter-Slanted Black Wedge (Crisp Crimson Edge) -->
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        class="fixed inset-y-0 h-full overflow-visible"
        :class="
          pageSwipeDirection === 'rtl'
            ? 'p5-route-swipe-black--rtl'
            : 'p5-route-swipe-black--ltr'
        "
      >
        <polygon
          points="0,-2 90,-2 100,102 10,102"
          fill="#080808"
          stroke="#E60012"
          stroke-width="6"
          vector-effect="non-scaling-stroke"
        />
      </svg>
    </div>
  </Teleport>
</template>
