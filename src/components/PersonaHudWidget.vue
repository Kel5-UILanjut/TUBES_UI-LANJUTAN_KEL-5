<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  isHeaderVisible: {
    type: Boolean,
    default: false
  }
})

const now = ref(new Date())
const weatherCode = ref(null)
const isDayWeather = ref(true)

let clockTimer = null
let weatherRefreshTimer = null

const monthNum = computed(() => String(now.value.getMonth() + 1))
const dayNum = computed(() => String(now.value.getDate()))
const dayDigits = computed(() => dayNum.value.split(''))

const dayLetters = computed(() => {
  const full = now.value
    .toLocaleDateString('en-US', { weekday: 'long' })
    .toUpperCase()
  const len = full.length
  const step = Math.min(16.5, 108 / Math.max(len, 1))
  const startX = -((len - 1) * step) / 2
  const accentIdx = Math.min(len - 2, Math.max(2, Math.floor(len * 0.62)))
  const tilts = [-6, 4, -5, 3, -4, 6, -5, 4, -3]
  const yOffsets = [1, -1.5, 1, -1, 1.5, -2.5, 1, -1, 1]

  return full.split('').map((ch, idx) => ({
    ch,
    x: Number((startX + idx * step).toFixed(1)),
    y: yOffsets[idx % yOffsets.length],
    rot: tilts[idx % tilts.length],
    size: idx === accentIdx ? (len >= 8 ? 31 : 34) : len >= 8 ? 25 : 28
  }))
})

const hours12 = computed(() => {
  const h = now.value.getHours() % 12 || 12
  return String(h).padStart(2, '0')
})

const minutesPadded = computed(() => String(now.value.getMinutes()).padStart(2, '0'))
const amPmLabel = computed(() => (now.value.getHours() >= 12 ? 'PM' : 'AM'))

const weatherType = computed(() => {
  const code = weatherCode.value
  if (code === null || code === undefined) return 'cloud'
  if (code === 0) return isDayWeather.value ? 'clear-day' : 'clear-night'
  if (code >= 1 && code <= 2) return isDayWeather.value ? 'partly-cloudy' : 'clear-night'
  if (code === 3 || (code >= 45 && code <= 48)) return 'cloud'
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain'
  if (code >= 95) return 'storm'
  return 'cloud'
})

const weatherAriaLabel = computed(() => {
  const labels = {
    'clear-day': 'Cerah',
    'clear-night': 'Malam Cerah',
    'partly-cloudy': 'Cerah Berawan',
    cloud: 'Berawan',
    rain: 'Hujan',
    storm: 'Badai Petir'
  }
  return `Cuaca saat ini: ${labels[weatherType.value] || 'Berawan'}`
})

async function fetchWeatherSilently(lat, lon) {
  try {
    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=weather_code,is_day&timezone=auto`
    const res = await fetch(forecastUrl)
    if (!res.ok) return
    const json = await res.json()
    const current = json.current || {}
    if (typeof current.weather_code === 'number') {
      weatherCode.value = current.weather_code
    }
    if (typeof current.is_day === 'number') {
      isDayWeather.value = current.is_day !== 0
    }
  } catch {
    // Abaikan error jaringan dan pertahankan ikon fallback
  }
}

async function fetchByIpSilently() {
  try {
    const res = await fetch('https://get.geojs.io/v1/ip/geo.json')
    if (res.ok) {
      const ipData = await res.json()
      const lat = Number.parseFloat(ipData.latitude)
      const lon = Number.parseFloat(ipData.longitude)
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        await fetchWeatherSilently(lat, lon)
        return
      }
    }
  } catch {
    // Abaikan jika GeoIP gagal
  }
  await fetchWeatherSilently(-6.2088, 106.8456)
}

function detectLocationForWeatherOnly() {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    fetchByIpSilently()
    return
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      fetchWeatherSilently(pos.coords.latitude, pos.coords.longitude)
    },
    () => {
      fetchByIpSilently()
    },
    {
      enableHighAccuracy: false,
      timeout: 6500,
      maximumAge: 300000
    }
  )
}

onMounted(() => {
  clockTimer = window.setInterval(() => {
    now.value = new Date()
  }, 1000)

  detectLocationForWeatherOnly()
  weatherRefreshTimer = window.setInterval(detectLocationForWeatherOnly, 15 * 60 * 1000)
})

onBeforeUnmount(() => {
  if (clockTimer) window.clearInterval(clockTimer)
  if (weatherRefreshTimer) window.clearInterval(weatherRefreshTimer)
})
</script>

<template>
  <aside
    aria-label="Kalender, Waktu, dan Cuaca Persona HUD"
    class="pointer-events-none fixed left-2 z-40 select-none transition-all duration-300 sm:left-4 min-[1600px]:left-6"
    :class="
      props.isHeaderVisible
        ? 'top-[82px] sm:top-[88px] min-[1600px]:top-[106px]'
        : 'top-2 left-2 sm:top-3.5 sm:left-3.5'
    "
  >
    <div
      class="relative w-[150px] sm:w-[168px] min-[1600px]:w-[178px] drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
    >
      <!-- Exact Vectorized Persona 5 HUD Traced Directly From Reference Screenshot -->
      <svg
        viewBox="30 10 198 156"
        class="block h-auto w-full overflow-visible"
        role="img"
        :aria-label="`${monthNum}/${dayNum} ${hours12}:${minutesPadded} ${amPmLabel} — ${weatherAriaLabel}`"
      >
        <!-- Layer 1: Exact White Outer Sticker Silhouette (Traced 1:1) -->
        <path
          id="p5-hud-outer-white"
          d="M 130,12 L 155,17 L 157,18 L 160,25 L 208,12 L 221,58 L 221,61 L 218,64 L 218,81 L 224,104 L 162,120 L 135,125 L 113,132 L 109,131 L 108,138 L 111,148 L 96,152 L 89,151 L 51,162 L 46,161 L 41,157 L 37,143 L 42,132 L 86,120 L 89,120 L 93,123 L 94,119 L 92,110 L 88,108 L 87,101 L 85,99 L 66,122 L 62,124 L 57,119 L 53,122 L 32,98 L 46,87 L 48,83 L 40,71 L 41,57 L 45,53 L 45,39 L 61,28 L 79,32 L 86,35 L 86,51 L 88,52 L 89,31 L 97,16 L 108,16 Z"
          fill="#ffffff"
        />

        <!-- Layer 2: Exact Black Inner Cutout for Month + Steep Diagonal Slash -->
        <path
          id="p5-hud-month-slash-black"
          d="M 64,34 L 81,38 L 82,56 L 87,60 L 98,68 L 64,115 L 58,111 L 54,113 L 40,99 L 59,83 L 52,80 L 45,71 L 45,60 L 51,55 L 51,41 Z"
          fill="#050505"
        />

        <!-- Layer 3: Exact Crisp White Diagonal Slash Bar (/) -->
        <path
          id="p5-hud-slash-white"
          d="M 92,64 L 94,66 L 57,102 L 53,100 Z"
          fill="#ffffff"
        />

        <!-- Layer 4: Exact Black Inner Cutout for Center Tall Day Number -->
        <path
          id="p5-hud-day-black"
          d="M 107,21 L 121,21 L 131,19 L 149,19 L 156,28 L 158,39 L 156,82 L 94,89 L 94,29 L 99,28 L 101,22 Z"
          fill="#050505"
        />

        <!-- Layer 5: Exact Black Inner Cutout for Overlapping Day Ribbon -->
        <path
          id="p5-hud-weekday-black"
          d="M 90,89 L 214,59 L 219,102 L 101,126 Z"
          fill="#050505"
        />

        <!-- Dynamic Month Text (Rotated inside Month Cutout) -->
        <text
          x="64"
          y="72"
          text-anchor="middle"
          transform="rotate(-15 64 58)"
          font-family="Anton, Impact, 'Arial Black', sans-serif"
          :font-size="monthNum.length > 1 ? 33 : 42"
          :letter-spacing="monthNum.length > 1 ? '-2' : '0'"
          fill="#ffffff"
          stroke="#050505"
          stroke-width="4.5"
          stroke-linejoin="round"
          paint-order="stroke fill"
        >
          {{ monthNum }}
        </text>

        <!-- Dynamic Day Text (Tall Center Numbers: Digit 1 White, Digit 2 Black w/ White Contour) -->
        <g transform="rotate(-5 125 54)">
          <template v-if="dayDigits.length > 1">
            <text
              x="108"
              y="78"
              text-anchor="middle"
              font-family="Anton, Impact, 'Arial Black', sans-serif"
              font-size="60"
              fill="#ffffff"
              stroke="#050505"
              stroke-width="4.5"
              stroke-linejoin="round"
              paint-order="stroke fill"
            >
              {{ dayDigits[0] }}
            </text>
            <text
              x="139"
              y="77"
              text-anchor="middle"
              font-family="Anton, Impact, 'Arial Black', sans-serif"
              font-size="60"
              fill="#050505"
              stroke="#ffffff"
              stroke-width="5.5"
              stroke-linejoin="round"
              paint-order="stroke fill"
            >
              {{ dayDigits[1] }}
            </text>
          </template>
          <text
            v-else
            x="125"
            y="78"
            text-anchor="middle"
            font-family="Anton, Impact, 'Arial Black', sans-serif"
            font-size="68"
            fill="#ffffff"
            stroke="#050505"
            stroke-width="5.5"
            stroke-linejoin="round"
            paint-order="stroke fill"
          >
            {{ dayNum }}
          </text>
        </g>

        <!-- Dynamic Weekday Text: 2-Pass Fused White Sticker Contour + Solid Black Ink Letters -->
        <g transform="translate(154 96) rotate(-13)">
          <!-- Pass 1: Fused White Outline Behind All Letters -->
          <g aria-hidden="true">
            <text
              v-for="(item, idx) in dayLetters"
              :key="`w-stroke-${idx}`"
              :transform="`translate(${item.x} ${item.y}) rotate(${item.rot})`"
              x="0"
              y="9"
              text-anchor="middle"
              font-family="Anton, Impact, 'Arial Black', sans-serif"
              :font-size="item.size"
              fill="#ffffff"
              stroke="#ffffff"
              stroke-width="6.5"
              stroke-linejoin="round"
            >
              {{ item.ch }}
            </text>
          </g>
          <!-- Pass 2: Solid Black Ink Letters on Top -->
          <g>
            <text
              v-for="(item, idx) in dayLetters"
              :key="`w-fill-${idx}`"
              :transform="`translate(${item.x} ${item.y}) rotate(${item.rot})`"
              x="0"
              y="9"
              text-anchor="middle"
              font-family="Anton, Impact, 'Arial Black', sans-serif"
              :font-size="item.size"
              fill="#050505"
            >
              {{ item.ch }}
            </text>
          </g>
        </g>

        <!-- Dynamic Time Text inside Bottom-Left Cutout Sticker ("04 16 PM") -->
        <g transform="translate(43 151) rotate(-15)">
          <text
            x="0"
            y="0"
            font-family="Anton, Impact, 'Arial Black', sans-serif"
            font-size="22"
            letter-spacing="-0.5"
            fill="#ffffff"
            stroke="#050505"
            stroke-width="4"
            stroke-linejoin="round"
            paint-order="stroke fill"
          >
            {{ hours12 }} {{ minutesPadded }}
          </text>
          <text
            x="49"
            y="0"
            font-family="Anton, Impact, 'Arial Black', sans-serif"
            font-size="11.5"
            letter-spacing="-0.3"
            fill="#050505"
          >
            {{ amPmLabel }}
          </text>
        </g>

        <!-- Animated Weather Graphic inside Top-Right Tilted White Box (Center 192, 40) -->
        <g
          class="pointer-events-auto cursor-pointer"
          transform="translate(192 40) rotate(-14)"
          @click="detectLocationForWeatherOnly"
        >
          <title>{{ weatherAriaLabel }}</title>
          <rect x="-24" y="-20" width="48" height="40" fill="transparent" />

          <!-- Animated Clear Day: Exact Persona Sharp-Ray Black Sun -->
          <g v-if="weatherType === 'clear-day'" class="p5-weather-sun">
            <circle cx="0" cy="0" r="9.5" fill="#050505" />
            <g fill="#050505">
              <polygon points="0,-20 -3.6,-12.5 3.6,-12.5" />
              <polygon points="0,20 -3.6,12.5 3.6,12.5" />
              <polygon points="-20,0 -12.5,-3.6 -12.5,3.6" />
              <polygon points="20,0 12.5,-3.6 12.5,3.6" />
              <polygon points="-14.2,-14.2 -6.8,-10.8 -10.8,-6.8" />
              <polygon points="14.2,14.2 6.8,10.8 10.8,6.8" />
              <polygon points="14.2,-14.2 10.8,-6.8 6.8,-10.8" />
              <polygon points="-14.2,14.2 -10.8,6.8 -6.8,10.8" />
            </g>
          </g>

          <!-- Animated Clear Night -->
          <g v-else-if="weatherType === 'clear-night'">
            <path
              class="p5-weather-moon"
              d="M 4,-13 A 14,14 0 1 0 15,7 A 11,11 0 0 1 4,-13 Z"
              fill="#050505"
            />
            <polygon
              class="p5-weather-star"
              points="12,-12 13.5,-8.5 17,-7 13.5,-5.5 12,-2 10.5,-5.5 7,-7 10.5,-8.5"
              fill="#050505"
            />
          </g>

          <!-- Animated Partly Cloudy -->
          <g v-else-if="weatherType === 'partly-cloudy'">
            <g class="p5-weather-sun" transform="translate(8 -6) scale(0.65)">
              <circle cx="0" cy="0" r="9" fill="#050505" />
              <g fill="#050505">
                <polygon points="0,-19 -3.5,-11.5 3.5,-11.5" />
                <polygon points="0,19 -3.5,11.5 3.5,11.5" />
                <polygon points="-19,0 -11.5,-3.5 -11.5,3.5" />
                <polygon points="19,0 11.5,-3.5 11.5,3.5" />
              </g>
            </g>
            <path
              class="p5-weather-cloud"
              d="M -15,12 H 11 A 6.5,6.5 0 0 0 12,-0.8 A 9,9 0 0 0 -5.5,-2.5 A 6,6 0 0 0 -15,12 Z"
              fill="#050505"
              stroke="#ffffff"
              stroke-width="2"
            />
          </g>

          <!-- Animated Rain -->
          <g v-else-if="weatherType === 'rain'">
            <path
              class="p5-weather-cloud"
              d="M -16,4 H 14 A 6.8,6.8 0 0 0 15.2,-9.5 A 9.5,9.5 0 0 0 -3.5,-11.2 A 6.5,6.5 0 0 0 -16,4 Z"
              fill="#050505"
            />
            <path
              class="p5-weather-cloud"
              d="M -11,-5 A 6,6 0 0 1 -3,-9"
              fill="none"
              stroke="#ffffff"
              stroke-width="1.8"
              stroke-linecap="round"
            />
            <g stroke="#050505" stroke-width="2.5" stroke-linecap="round">
              <line class="p5-weather-rain-drop" x1="-9" y1="8" x2="-13" y2="17" />
              <line
                class="p5-weather-rain-drop p5-weather-rain-drop-delay-1"
                x1="0"
                y1="8"
                x2="-4"
                y2="17"
              />
              <line
                class="p5-weather-rain-drop p5-weather-rain-drop-delay-2"
                x1="9"
                y1="8"
                x2="5"
                y2="17"
              />
            </g>
          </g>

          <!-- Animated Storm -->
          <g v-else-if="weatherType === 'storm'">
            <path
              class="p5-weather-cloud"
              d="M -16,3 H 14 A 6.8,6.8 0 0 0 15.2,-10.5 A 9.5,9.5 0 0 0 -3.5,-12.2 A 6.5,6.5 0 0 0 -16,3 Z"
              fill="#050505"
            />
            <path
              class="p5-weather-cloud"
              d="M -11,-6 A 6,6 0 0 1 -3,-10"
              fill="none"
              stroke="#ffffff"
              stroke-width="1.8"
              stroke-linecap="round"
            />
            <polygon
              class="p5-weather-bolt"
              points="2,2 -6,12 -1,12 -3,20 9,8 3,8"
              fill="#050505"
              stroke="#ffffff"
              stroke-width="1.4"
              stroke-linejoin="round"
            />
          </g>

          <!-- Animated Cloudy -->
          <g v-else>
            <path
              class="p5-weather-cloud"
              d="M -16,10 H 14 A 7,7 0 0 0 15.4,-4 A 9.8,9.8 0 0 0 -4,-6 A 6.8,6.8 0 0 0 -16,10 Z"
              fill="#050505"
            />
            <path
              class="p5-weather-cloud"
              d="M -11,0 A 6,6 0 0 1 -3,-4 M 3,-5 A 6.5,6.5 0 0 1 11,-2"
              fill="none"
              stroke="#ffffff"
              stroke-width="2"
              stroke-linecap="round"
            />
          </g>
        </g>
      </svg>
    </div>
  </aside>
</template>
