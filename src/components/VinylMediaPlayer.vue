<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

defineProps({
  isDarkTheme: {
    type: Boolean,
    default: false
  }
})

const TRACKS = [
  {
    id: 'beneath-the-mask',
    title: 'Beneath the Mask',
    artist: 'Lyn • Persona 5 OST',
    src: '/audio/beneath-the-mask.m4a',
    accentLabel: 'P5'
  },
  {
    id: 'iwatodai-dorm-reload',
    title: 'Iwatodai Dorm -Reload-',
    artist: 'Lotus Juice • Persona 3 Reload',
    src: '/audio/iwatodai-dorm-reload.mp3',
    accentLabel: 'P3R'
  }
]

const DEFAULT_VOLUME = 0.3
const STORAGE_KEY = 'kel5_vinyl_player_settings'

function loadPersistedSettings() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null

    const parsedVolume = Number(parsed.volume)
    const validVolume = Number.isFinite(parsedVolume)
      ? Math.min(1, Math.max(0, parsedVolume))
      : DEFAULT_VOLUME

    const parsedLastNonZero = Number(parsed.lastNonZeroVolume)
    const validLastNonZero =
      Number.isFinite(parsedLastNonZero) && parsedLastNonZero > 0
        ? Math.min(1, parsedLastNonZero)
        : validVolume > 0
          ? validVolume
          : DEFAULT_VOLUME

    const parsedTrack = Number.parseInt(parsed.trackIndex, 10)
    const validTrackIndex =
      Number.isInteger(parsedTrack) && parsedTrack >= 0 && parsedTrack < TRACKS.length
        ? parsedTrack
        : 0

    return {
      isMuted: Boolean(parsed.isMuted),
      volume: validVolume,
      lastNonZeroVolume: validLastNonZero,
      trackIndex: validTrackIndex
    }
  } catch {
    return null
  }
}

const initialSettings = loadPersistedSettings()

const audioRef = ref(null)
const currentTrackIndex = ref(initialSettings?.trackIndex ?? 0)
const isPlaying = ref(false)
const isMuted = ref(initialSettings?.isMuted ?? false)
const volume = ref(initialSettings?.volume ?? DEFAULT_VOLUME)
const lastNonZeroVolume = ref(initialSettings?.lastNonZeroVolume ?? DEFAULT_VOLUME)
const isCollapsed = ref(true)
const showTrackSelector = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const audioError = ref('')
const userPausedInSession = ref(false)
let detachGestureAutoplay = null

function persistSettings() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        isMuted: isMuted.value,
        volume: volume.value,
        lastNonZeroVolume: lastNonZeroVolume.value,
        trackIndex: currentTrackIndex.value
      })
    )
  } catch {
    // Abaikan jika storage diblokir browser
  }
}

const volumePercent = computed(() => (isMuted.value ? 0 : Math.round(volume.value * 100)))

const currentTrack = computed(() => TRACKS[currentTrackIndex.value] || TRACKS[0])

const progressPercent = computed(() => {
  if (!duration.value || !Number.isFinite(duration.value)) return 0
  return Math.min(100, Math.max(0, (currentTime.value / duration.value) * 100))
})

function formatTime(seconds) {
  if (!seconds || !Number.isFinite(seconds)) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

function applyAudioVolume() {
  const audio = audioRef.value
  if (!audio) return
  audio.volume = volume.value
  audio.muted = isMuted.value
}

function clearGestureAutoplay() {
  if (detachGestureAutoplay) {
    detachGestureAutoplay()
    detachGestureAutoplay = null
  }
}

function scheduleGestureAutoplay() {
  if (typeof window === 'undefined' || detachGestureAutoplay || userPausedInSession.value) return
  const onFirstInteraction = async () => {
    clearGestureAutoplay()
    if (userPausedInSession.value || isPlaying.value) return
    await playAudio()
  }
  window.addEventListener('pointerdown', onFirstInteraction, { passive: true, once: true })
  window.addEventListener('keydown', onFirstInteraction, { passive: true, once: true })
  detachGestureAutoplay = () => {
    window.removeEventListener('pointerdown', onFirstInteraction)
    window.removeEventListener('keydown', onFirstInteraction)
  }
}

async function playAudio({ isAutoplayAttempt = false } = {}) {
  const audio = audioRef.value
  if (!audio) return
  audioError.value = ''
  applyAudioVolume()
  try {
    await audio.play()
    isPlaying.value = true
    clearGestureAutoplay()
  } catch {
    isPlaying.value = false
    if (isAutoplayAttempt) {
      audioError.value = 'Klik untuk mulai memutar audio'
      scheduleGestureAutoplay()
    } else {
      audioError.value = 'Klik play untuk memutar audio'
    }
  }
}

function pauseAudio() {
  const audio = audioRef.value
  if (!audio) return
  userPausedInSession.value = true
  clearGestureAutoplay()
  audio.pause()
  isPlaying.value = false
}

function togglePlay() {
  if (isPlaying.value) {
    pauseAudio()
  } else {
    userPausedInSession.value = false
    playAudio()
  }
}

function handleDiscTriggerClick() {
  isCollapsed.value = false
  if (!isPlaying.value && !userPausedInSession.value) {
    playAudio()
  }
}

function selectTrack(newIndex, shouldAutoPlay = true) {
  const normalized = ((newIndex % TRACKS.length) + TRACKS.length) % TRACKS.length
  currentTrackIndex.value = normalized
  currentTime.value = 0
  duration.value = 0
  audioError.value = ''
  persistSettings()

  const audio = audioRef.value
  if (!audio) return
  audio.src = TRACKS[normalized].src
  applyAudioVolume()
  audio.load()
  if (shouldAutoPlay) {
    userPausedInSession.value = false
    playAudio()
  } else {
    isPlaying.value = false
  }
}

function nextTrack() {
  selectTrack(currentTrackIndex.value + 1, isPlaying.value)
}

function prevTrack() {
  const audio = audioRef.value
  if (audio && audio.currentTime > 3) {
    audio.currentTime = 0
    currentTime.value = 0
    return
  }
  selectTrack(currentTrackIndex.value - 1, isPlaying.value)
}

function toggleMute() {
  if (isMuted.value) {
    isMuted.value = false
    if (volume.value === 0) {
      volume.value = lastNonZeroVolume.value || DEFAULT_VOLUME
    }
  } else {
    isMuted.value = true
  }
  applyAudioVolume()
  persistSettings()
}

function handleVolumeInput(event) {
  const percent = Number(event.target.value)
  const nextVolume = Math.min(1, Math.max(0, percent / 100))
  volume.value = nextVolume
  if (nextVolume > 0) {
    lastNonZeroVolume.value = nextVolume
    isMuted.value = false
  } else {
    isMuted.value = true
  }
  applyAudioVolume()
  persistSettings()
}

function seekToRatio(event) {
  const audio = audioRef.value
  if (!audio || !duration.value) return
  const rect = event.currentTarget.getBoundingClientRect()
  const clickX = event.clientX - rect.left
  const ratio = Math.min(1, Math.max(0, clickX / rect.width))
  audio.currentTime = ratio * duration.value
  currentTime.value = audio.currentTime
}

function handleTimeUpdate() {
  if (audioRef.value) {
    currentTime.value = audioRef.value.currentTime || 0
  }
}

function handleLoadedMetadata() {
  if (audioRef.value && Number.isFinite(audioRef.value.duration)) {
    duration.value = audioRef.value.duration
  }
}

function handleEnded() {
  selectTrack(currentTrackIndex.value + 1, true)
}

function handleAudioError() {
  isPlaying.value = false
  audioError.value = 'Audio gagal dimuat'
}

onMounted(() => {
  applyAudioVolume()
  playAudio({ isAutoplayAttempt: true })
})

onBeforeUnmount(() => {
  clearGestureAutoplay()
  if (audioRef.value) {
    audioRef.value.pause()
  }
})
</script>

<template>
  <aside
    aria-label="Vinyl Media Player"
    class="fixed bottom-3 left-3 z-40 sm:bottom-5 sm:left-5 min-[1600px]:bottom-6 min-[1600px]:left-6 select-none"
  >
    <audio
      ref="audioRef"
      :src="currentTrack.src"
      preload="metadata"
      @timeupdate="handleTimeUpdate"
      @loadedmetadata="handleLoadedMetadata"
      @ended="handleEnded"
      @error="handleAudioError"
    />

    <!-- Standalone Borderless Large Vinyl Disc (Default Resting View) -->
    <button
      v-if="isCollapsed"
      type="button"
      @click="handleDiscTriggerClick"
      :aria-label="`Buka media player (${currentTrack.title})`"
      :title="`${currentTrack.title} — Klik untuk membuka kontrol musik`"
      class="group relative w-16 h-16 sm:w-20 sm:h-20 min-[1600px]:w-[86px] min-[1600px]:h-[86px] rounded-full flex items-center justify-center bg-transparent border-0 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 transition-transform duration-300 hover:scale-105 active:scale-95 drop-shadow-[0_12px_26px_rgba(0,0,0,0.68)]"
    >
      <span
        class="vinyl-disc-spin vinyl-grooves relative w-full h-full rounded-full flex items-center justify-center overflow-hidden"
        :class="{ 'is-playing': isPlaying }"
      >
        <span class="vinyl-sheen absolute inset-0 rounded-full pointer-events-none" />
        <!-- Outer subtle groove rim highlight -->
        <span class="absolute inset-[3px] rounded-full border border-white/10 pointer-events-none" />
        <span class="absolute inset-[11px] rounded-full border border-white/[0.06] pointer-events-none" />
        <!-- Center Vinyl Label -->
        <span
          class="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#E60012] flex items-center justify-center shadow-inner"
        >
          <span class="text-[8px] sm:text-[9px] font-black tracking-tighter text-white/95 leading-none translate-y-[-6px]">
            {{ currentTrack.accentLabel }}
          </span>
          <span class="absolute w-2.5 h-2.5 rounded-full bg-neutral-950 ring-1 ring-white/40" />
        </span>
      </span>
    </button>

    <!-- Expanded Vinyl Turntable Panel -->
    <div
      v-else
      class="w-[300px] sm:w-[328px] rounded-2xl border-0 p-3 backdrop-blur-md transition-all duration-200 overflow-hidden shadow-2xl"
      :class="
        isDarkTheme
          ? 'bg-[#111111]/92 text-white'
          : 'bg-white/95 text-gray-900'
      "
    >
      <div class="flex items-center gap-3.5">
        <!-- Large Spinning Vinyl Turntable Prop -->
        <button
          type="button"
          @click="togglePlay"
          :aria-label="isPlaying ? `Pause ${currentTrack.title}` : `Play ${currentTrack.title}`"
          class="relative w-20 h-20 shrink-0 flex items-center justify-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-full"
          title="Klik vinyl untuk Play/Pause"
        >
          <!-- Spinning Vinyl Disc -->
          <span
            class="vinyl-disc-spin vinyl-grooves relative w-full h-full rounded-full flex items-center justify-center overflow-hidden shadow-lg"
            :class="{ 'is-playing': isPlaying }"
          >
            <span class="vinyl-sheen absolute inset-0 rounded-full pointer-events-none" />
            <span class="absolute inset-[3px] rounded-full border border-white/10 pointer-events-none" />
            <!-- Center Label -->
            <span
              class="relative w-8 h-8 rounded-full bg-[#E60012] flex items-center justify-center shadow-sm"
            >
              <span class="text-[8px] font-black tracking-tighter text-white/95 leading-none translate-y-[-5px]">
                {{ currentTrack.accentLabel }}
              </span>
              <span class="absolute w-2.5 h-2.5 rounded-full bg-neutral-950 ring-1 ring-white/40" />
            </span>
          </span>

          <!-- Tonearm Needle Prop -->
          <span
            aria-hidden="true"
            class="pointer-events-none absolute -top-0.5 right-0 w-3.5 h-3.5 rounded-full flex items-center justify-center transition-colors shadow"
            :class="isDarkTheme ? 'bg-neutral-800' : 'bg-gray-200'"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-red-500" />
          </span>
          <span
            aria-hidden="true"
            class="pointer-events-none absolute top-1 right-1.5 w-0.5 h-9 origin-top rounded-full transition-transform duration-300"
            :class="[
              isDarkTheme ? 'bg-neutral-300' : 'bg-gray-600',
              isPlaying ? 'rotate-[24deg]' : 'rotate-[4deg]'
            ]"
          >
            <span class="absolute bottom-0 -left-0.5 w-1.5 h-2 rounded-xs bg-[#E60012]" />
          </span>
        </button>

        <!-- Track Info & Playback Controls -->
        <div class="min-w-0 flex-1">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span
                  class="inline-block w-1.5 h-1.5 rounded-full"
                  :class="isPlaying ? 'bg-[#E60012] animate-pulse' : 'bg-neutral-400'"
                />
                <span
                  class="text-[10px] font-bold uppercase tracking-widest"
                  :class="isDarkTheme ? 'text-red-400' : 'text-red-600'"
                >
                  {{ isPlaying ? 'Now Playing' : 'Vinyl Deck' }} • {{ currentTrackIndex + 1 }}/{{ TRACKS.length }}
                </span>
              </div>
              <p
                class="text-sm font-bold truncate mt-0.5"
                :title="currentTrack.title"
              >
                {{ currentTrack.title }}
              </p>
              <p
                class="text-[11px] truncate"
                :class="isDarkTheme ? 'text-neutral-400' : 'text-gray-500'"
              >
                {{ audioError || currentTrack.artist }}
              </p>
            </div>

            <button
              type="button"
              @click="isCollapsed = true"
              aria-label="Kecilkan media player"
              class="p-1 rounded-lg transition shrink-0"
              :class="isDarkTheme ? 'hover:bg-white/10 text-neutral-400 hover:text-white' : 'hover:bg-gray-100 text-gray-400 hover:text-gray-700'"
              title="Minimize"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          <!-- Seekable Progress Bar -->
          <div class="mt-2 flex items-center gap-2">
            <div
              role="progressbar"
              :aria-valuenow="Math.round(progressPercent)"
              aria-valuemin="0"
              aria-valuemax="100"
              @click="seekToRatio"
              class="relative h-1.5 flex-1 rounded-full cursor-pointer overflow-hidden"
              :class="isDarkTheme ? 'bg-white/15' : 'bg-gray-200'"
            >
              <div
                class="h-full bg-[#E60012] transition-all duration-150"
                :style="{ width: `${progressPercent}%` }"
              />
            </div>
            <span
              class="text-[10px] tabular-nums shrink-0"
              :class="isDarkTheme ? 'text-neutral-400' : 'text-gray-500'"
            >
              {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
            </span>
          </div>

          <!-- Transport & Music Selector Controls -->
          <div class="mt-2 flex items-center justify-between gap-2">
            <div class="flex items-center gap-0.5">
              <button
                type="button"
                @click="prevTrack"
                aria-label="Lagu sebelumnya"
                class="p-1 rounded-lg transition"
                :class="isDarkTheme ? 'hover:bg-white/10 text-neutral-300 hover:text-white' : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                </svg>
              </button>

              <button
                type="button"
                @click="togglePlay"
                :aria-label="isPlaying ? 'Pause' : 'Play'"
                :aria-pressed="isPlaying"
                class="px-2.5 py-1 rounded-full bg-[#E60012] text-white text-[11px] font-bold uppercase tracking-wider hover:bg-red-700 transition flex items-center gap-1 shadow-sm"
              >
                <svg v-if="isPlaying" class="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                </svg>
                <svg v-else class="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
                <span>{{ isPlaying ? 'Pause' : 'Play' }}</span>
              </button>

              <button
                type="button"
                @click="nextTrack"
                aria-label="Lagu berikutnya"
                class="p-1 rounded-lg transition"
                :class="isDarkTheme ? 'hover:bg-white/10 text-neutral-300 hover:text-white' : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              @click="showTrackSelector = !showTrackSelector"
              :aria-expanded="showTrackSelector"
              aria-label="Buka music selector"
              class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border transition shrink-0"
              :class="
                showTrackSelector
                  ? 'bg-[#E60012] border-[#E60012] text-white'
                  : isDarkTheme
                    ? 'border-white/20 text-neutral-300 hover:bg-white/10 hover:text-white'
                    : 'border-gray-300 text-gray-600 hover:bg-gray-100'
              "
            >
              Playlist
            </button>
          </div>

          <!-- Volume Slider Control -->
          <div class="mt-1.5 flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              @click="toggleMute"
              :aria-label="isMuted || volumePercent === 0 ? 'Unmute audio' : 'Mute audio'"
              :aria-pressed="isMuted || volumePercent === 0"
              class="p-0.5 rounded transition shrink-0"
              :class="isDarkTheme ? 'hover:bg-white/10 text-neutral-400 hover:text-white' : 'hover:bg-gray-100 text-gray-500 hover:text-gray-900'"
              :title="isMuted || volumePercent === 0 ? 'Unmute' : 'Mute'"
            >
              <svg v-if="isMuted || volumePercent === 0" class="w-3.5 h-3.5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
              </svg>
              <svg v-else class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              </svg>
            </button>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              :value="volumePercent"
              @input="handleVolumeInput"
              aria-label="Volume musik"
              class="min-w-0 flex-1 h-1 cursor-pointer accent-[#E60012] rounded-lg"
              :class="isDarkTheme ? 'bg-white/20' : 'bg-gray-200'"
            />
            <span
              class="text-[10px] tabular-nums w-7 text-right shrink-0"
              :class="isDarkTheme ? 'text-neutral-400' : 'text-gray-500'"
            >
              {{ volumePercent }}%
            </span>
          </div>
        </div>
      </div>

      <!-- Music Selector List -->
      <div
        v-if="showTrackSelector"
        class="mt-2.5 pt-2 border-t space-y-1"
        :class="isDarkTheme ? 'border-white/15' : 'border-gray-200'"
        role="listbox"
        aria-label="Pilih Lagu"
      >
        <p
          class="text-[10px] font-bold uppercase tracking-widest px-1"
          :class="isDarkTheme ? 'text-neutral-400' : 'text-gray-500'"
        >
          Music Selector
        </p>
        <button
          v-for="(track, index) in TRACKS"
          :key="track.id"
          type="button"
          role="option"
          :aria-selected="index === currentTrackIndex"
          @click="selectTrack(index, true)"
          class="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-left transition"
          :class="
            index === currentTrackIndex
              ? isDarkTheme
                ? 'bg-[#E60012]/20 border border-[#E60012]/60 text-white'
                : 'bg-red-50 border border-red-200 text-red-900'
              : isDarkTheme
                ? 'hover:bg-white/10 text-neutral-300 border border-transparent'
                : 'hover:bg-gray-100 text-gray-700 border border-transparent'
          "
        >
          <div class="flex items-center gap-2 min-w-0">
            <span
              class="text-[10px] font-bold tabular-nums w-4 shrink-0"
              :class="index === currentTrackIndex ? 'text-[#E60012]' : isDarkTheme ? 'text-neutral-500' : 'text-gray-400'"
            >
              0{{ index + 1 }}
            </span>
            <div class="min-w-0">
              <p class="text-xs font-semibold truncate">{{ track.title }}</p>
              <p
                class="text-[10px] truncate"
                :class="isDarkTheme ? 'text-neutral-400' : 'text-gray-500'"
              >
                {{ track.artist }}
              </p>
            </div>
          </div>
          <span
            v-if="index === currentTrackIndex"
            class="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#E60012] text-white shrink-0"
          >
            {{ isPlaying ? 'Playing' : 'Active' }}
          </span>
        </button>
      </div>
    </div>
  </aside>
</template>
