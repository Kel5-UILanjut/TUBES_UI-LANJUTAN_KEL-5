<script setup>
import { computed } from 'vue'

const props = defineProps({
  text: {
    type: String,
    default: '',
  },
  svgClass: {
    type: String,
    default: '',
  },
})

const BOX_ROTATIONS = [-4.2, 3.2, -3.5, 4.0, -2.8, 3.6, -3.8, 3.0]
const GLYPH_ROTATIONS = [-3.0, 2.5, -2.6, 3.0, -2.0, 2.4, -2.8, 2.2]
const Y_OFFSETS = [-1.4, 1.2, -1.0, 1.5, -1.1, 1.3]
const STYLES = ['white', 'white', 'blackOnWhite', 'white', 'blackOnWhite']

const FONT_SERIF = "Georgia, 'Times New Roman', serif"
const FONT_SANS = "'Arial Black', Impact, Anton, sans-serif"

function getCharAdvance(ch, size, isSerif) {
  const isUpper = ch === ch.toUpperCase() && ch !== ch.toLowerCase()
  if (ch === 'i' || ch === 'l' || ch === 'I' || ch === 'j') {
    return size * (isSerif ? 0.38 : 0.36)
  }
  if (ch === 'f' || ch === 'r' || ch === 't') {
    return size * (isSerif ? 0.46 : 0.44)
  }
  if (ch === 'm' || ch === 'w' || ch === 'M' || ch === 'W') {
    return size * (isSerif ? 0.88 : 0.86)
  }
  if (/^[0-9]$/.test(ch)) {
    return size * (isSerif ? 0.66 : 0.64)
  }
  if (isUpper) {
    return size * (isSerif ? 0.74 : 0.68)
  }
  return size * (isSerif ? 0.58 : 0.58)
}

const layout = computed(() => {
  const raw = String(props.text || '').trim() || 'Team Member'
  const words = raw.split(/\s+/).filter(Boolean)

  // Group into balanced 1-2 rows (prefer single line up to ~15 chars, 2 lines for 3-word names)
  const rows = []
  let curRow = []
  let curLen = 0
  for (const w of words) {
    const projected = curRow.length === 0 ? w.length : curLen + 1 + w.length
    if (curRow.length > 0 && projected > 15) {
      rows.push(curRow)
      curRow = [w]
      curLen = w.length
    } else {
      curRow.push(w)
      curLen = projected
    }
  }
  if (curRow.length > 0) rows.push(curRow)

  const ROW_STEP_Y = 76
  const WORD_GAP = 22
  let globalIdx = 0
  let maxRowWidth = 0
  const allBoxes = []
  const rowSpans = []

  rows.forEach((rowWords, rIdx) => {
    let cursorX = 14
    const rowY = 46 + rIdx * ROW_STEP_Y
    const rowStartX = cursorX

    rowWords.forEach((word) => {
      const chars = Array.from(word)
      chars.forEach((ch, cIdx) => {
        const isFirstOfWord = cIdx === 0
        const isSerif = isFirstOfWord || (globalIdx + cIdx) % 3 === 1
        const size = isFirstOfWord ? 56 : [45, 47, 44, 48, 46][(globalIdx + cIdx) % 5]

        // Keep exact natural spelling/casing so names remain immediately legible
        const displayCh = ch

        const advance = getCharAdvance(displayCh, size, isSerif)
        const boxW = Math.max(advance + 15, 32)
        const boxH = isFirstOfWord ? 62 : [52, 54, 51, 55, 53][(globalIdx + cIdx) % 5]
        const boxRot = BOX_ROTATIONS[(globalIdx + cIdx) % BOX_ROTATIONS.length]
        const glyphRot = GLYPH_ROTATIONS[(globalIdx + cIdx) % GLYPH_ROTATIONS.length]
        const dy = Y_OFFSETS[(globalIdx + cIdx) % Y_OFFSETS.length]

        // Word initials stand out in bold crimson serif; remaining letters stay ultra-readable
        let variant = STYLES[(globalIdx + cIdx) % STYLES.length]
        if (isFirstOfWord) {
          variant = 'red'
        } else if (cIdx === 1 && variant === 'blackOnWhite') {
          variant = 'white'
        }

        const cx = cursorX + boxW / 2
        const cy = rowY + dy
        const hw = boxW / 2
        const hh = boxH / 2
        const skewTop = (globalIdx + cIdx) % 2 === 0 ? 1.6 : -1.6
        const skewBot = (globalIdx + cIdx) % 2 === 0 ? -1.4 : 1.5
        const polyPoints = `${(-hw + skewTop).toFixed(1)},${(-hh).toFixed(1)} ${(hw + skewBot).toFixed(1)},${(-hh + 1.4).toFixed(1)} ${(hw - skewTop).toFixed(1)},${(hh).toFixed(1)} ${(-hw - skewBot).toFixed(1)},${(hh - 1.4).toFixed(1)}`

        const tw = hw - 2.6
        const th = hh - 2.8
        const tilePoints = `${(-tw - 0.8).toFixed(1)},${(-th + 0.8).toFixed(1)} ${(tw + 0.8).toFixed(1)},${(-th).toFixed(1)} ${(tw - 0.8).toFixed(1)},${(th - 0.8).toFixed(1)} ${(-tw + 0.6).toFixed(1)},${(th + 0.5).toFixed(1)}`

        allBoxes.push({
          key: `${rIdx}-${word}-${cIdx}-${globalIdx}`,
          ch: displayCh,
          cx: Number(cx.toFixed(1)),
          cy: Number(cy.toFixed(1)),
          boxRot,
          glyphRot,
          size,
          fontFamily: isSerif ? FONT_SERIF : FONT_SANS,
          variant,
          polyPoints,
          tilePoints,
        })

        cursorX += advance + 7.5
        globalIdx += 1
      })
      cursorX += WORD_GAP
    })

    const rowEndX = cursorX - WORD_GAP + 14
    if (rowEndX > maxRowWidth) maxRowWidth = rowEndX
    rowSpans.push({
      startX: rowStartX,
      endX: rowEndX - 10,
      y: rowY,
    })
  })

  // Red jagged splash bridge connecting 2-row names cleanly
  let bridgePath = ''
  if (rowSpans.length > 1) {
    const first = rowSpans[0]
    const second = rowSpans[1]
    const minX = Math.max(first.startX, 14) + 12
    const maxX = Math.min(Math.max(first.endX, second.endX), maxRowWidth) - 18
    const midY = (first.y + second.y) / 2
    bridgePath = `${minX},${midY - 8} ${minX + 75},${midY - 14} ${(minX + maxX) / 2},${midY - 6} ${maxX},${midY - 15} ${maxX - 14},${midY + 9} ${(minX + maxX) / 2 + 24},${midY + 5} ${minX + 40},${midY + 13} ${minX - 6},${midY + 5}`
  }

  const totalWidth = Math.max(Math.ceil(maxRowWidth + 14), 240)
  const totalHeight = Math.max(rows.length * ROW_STEP_Y + 26, 98)

  return {
    viewBox: `0 0 ${totalWidth} ${totalHeight}`,
    rowCount: rows.length,
    centerX: totalWidth / 2,
    centerY: totalHeight / 2,
    bridgePath,
    boxes: allBoxes,
  }
})
</script>

<template>
  <!-- Spans full text-column width (matching bio width) while capping single-line vertical blowup cleanly -->
  <svg
    :viewBox="layout.viewBox"
    preserveAspectRatio="xMinYMid meet"
    :class="
      props.svgClass
        ? `${props.svgClass} overflow-visible drop-shadow-[0_6px_14px_rgba(0,0,0,0.82)]`
        : layout.rowCount > 1
          ? 'block h-auto w-full max-w-xl min-[1600px]:max-w-2xl overflow-visible drop-shadow-[0_6px_14px_rgba(0,0,0,0.82)]'
          : 'block h-auto w-full max-w-xl min-[1600px]:max-w-2xl max-h-[120px] sm:max-h-[135px] min-[1600px]:max-h-[165px] overflow-visible drop-shadow-[0_6px_14px_rgba(0,0,0,0.82)]'
    "
    aria-hidden="true"
  >
    <g :transform="`rotate(-1.8 ${layout.centerX} ${layout.centerY})`">
      <!-- Crimson Splash Bridge Behind Multi-Line Clusters -->
      <polygon
        v-if="layout.bridgePath"
        :points="layout.bridgePath"
        fill="#E60012"
        stroke="#050505"
        stroke-width="4"
        stroke-linejoin="miter"
      />

      <!-- Pass 1: Offset Hard Red Shadow Silhouette Behind Stepped Letter Blocks -->
      <g transform="translate(5 5)">
        <polygon
          v-for="b in layout.boxes"
          :key="`shadow-${b.key}`"
          :transform="`translate(${b.cx} ${b.cy}) rotate(${b.boxRot})`"
          :points="b.polyPoints"
          fill="#E60012"
          stroke="#E60012"
          stroke-width="10"
          stroke-linejoin="miter"
        />
      </g>

      <!-- Pass 2: Fused Outer Black Ink Silhouette -->
      <g>
        <polygon
          v-for="b in layout.boxes"
          :key="`black-outer-${b.key}`"
          :transform="`translate(${b.cx} ${b.cy}) rotate(${b.boxRot})`"
          :points="b.polyPoints"
          fill="#050505"
          stroke="#050505"
          stroke-width="11"
          stroke-linejoin="miter"
        />
      </g>

      <!-- Pass 3: Stepped Crisp White Paper Border Around Cluster -->
      <g>
        <polygon
          v-for="b in layout.boxes"
          :key="`white-step-${b.key}`"
          :transform="`translate(${b.cx} ${b.cy}) rotate(${b.boxRot})`"
          :points="b.polyPoints"
          fill="#ffffff"
          stroke="#ffffff"
          stroke-width="5.5"
          stroke-linejoin="miter"
        />
      </g>

      <!-- Pass 4: Inner Solid Black Bed Merging All Cutout Blocks -->
      <g>
        <polygon
          v-for="b in layout.boxes"
          :key="`black-bed-${b.key}`"
          :transform="`translate(${b.cx} ${b.cy}) rotate(${b.boxRot})`"
          :points="b.polyPoints"
          fill="#050505"
        />
      </g>

      <!-- Pass 5: White Cutout Magazine Tiles + Crisp Readable Imperfect Letters -->
      <g
        v-for="b in layout.boxes"
        :key="`glyph-${b.key}`"
        :transform="`translate(${b.cx} ${b.cy}) rotate(${b.boxRot})`"
      >
        <polygon
          v-if="b.variant === 'blackOnWhite'"
          :points="b.tilePoints"
          fill="#ffffff"
        />
        <text
          :transform="`rotate(${b.glyphRot - b.boxRot})`"
          x="0"
          :y="Math.round(b.size * 0.34)"
          text-anchor="middle"
          :font-family="b.fontFamily"
          :font-size="b.size"
          font-weight="900"
          :fill="
            b.variant === 'red'
              ? '#E60012'
              : b.variant === 'blackOnWhite'
                ? '#050505'
                : '#ffffff'
          "
        >
          {{ b.ch }}
        </text>
      </g>
    </g>
  </svg>
</template>
