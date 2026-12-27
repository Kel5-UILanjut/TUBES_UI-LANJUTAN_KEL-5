<script setup>
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import NavBar from '@/components/NavBar.vue'
import FooterBar from '@/components/FooterBar.vue'
import PageBreadcrumb from '@/components/PageBreadcrumb.vue'

const route = useRoute()

const isHomeRoute = computed(() => route.path === '/')

watch(
  () => route.fullPath,
  () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
)
</script>

<template>
  <div id="app-container" class="flex min-h-screen flex-col bg-neutral-50 font-body text-neutral-700">
    <NavBar />

    <main class="mx-auto w-full max-w-6xl flex-grow px-4 py-8 sm:px-6 lg:py-10">
      <PageBreadcrumb v-if="!isHomeRoute" />
      <router-view v-slot="{ Component, route: currentRoute }">
        <Transition name="studio-fade" mode="out-in">
          <component :is="Component" :key="currentRoute.path" />
        </Transition>
      </router-view>
    </main>

    <FooterBar />
  </div>
</template>
