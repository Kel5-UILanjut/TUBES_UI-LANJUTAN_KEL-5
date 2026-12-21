import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import AboutView from '@/views/AboutView.vue'
import MemberDetailView from '@/views/MemberDetailView.vue'
import MemberLoginView from '@/views/MemberLoginView.vue'
import DeveloperProfileView from '@/views/DeveloperProfileView.vue'
import ProjectsView from '@/views/ProjectsView.vue'
import ProjectDetailView from '@/views/ProjectDetailView.vue'
import ContactView from '@/views/ContactView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import { useAuthStore } from '@/stores/auth'
import { triggerPageSwipe } from '@/composables/usePageTransition'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView,
    meta: { title: 'Home - Team Portfolio' }
  },
  {
    path: '/about',
    name: 'About',
    component: AboutView,
    meta: { title: 'About Team - Team Portfolio' }
  },
  {
    path: '/about/:id',
    name: 'MemberDetail',
    component: MemberDetailView,
    props: true,
    meta: { title: 'Profil Anggota - Team Portfolio' }
  },
  {
    path: '/projects',
    name: 'Projects',
    component: ProjectsView,
    meta: { title: 'Project Showcase - Team Portfolio' }
  },
  {
    path: '/projects/:id',
    name: 'ProjectDetail',
    component: ProjectDetailView,
    props: true,
    meta: { title: 'Project Detail - Team Portfolio' }
  },
  {
    path: '/contact',
    name: 'Contact',
    component: ContactView,
    meta: { title: 'Contact - Team Portfolio' }
  },
  {
    path: '/loginmembers',
    name: 'MemberLogin',
    component: MemberLoginView,
    meta: { title: 'Login Developer - Team Portfolio', guestOnly: true }
  },
  {
    path: '/developer',
    name: 'DeveloperProfile',
    component: DeveloperProfileView,
    meta: { title: 'Edit Profil Developer - Team Portfolio', requiresMemberAuth: true }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFoundView,
    meta: { title: '404 - Halaman Tidak Ditemukan' }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    return { top: 0, behavior: 'auto' }
  }
})

router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    document.title = to.meta.title
  }

  const authStore = useAuthStore()
  if (to.meta.requiresMemberAuth && !authStore.isAuthenticated) {
    next({ name: 'MemberLogin', query: { redirect: to.fullPath } })
    return
  }
  if (to.meta.guestOnly && authStore.isAuthenticated) {
    next({ name: 'DeveloperProfile' })
    return
  }

  // Initial app mount or query/hash change on same path: no page swipe
  if (!from.matched.length || to.path === from.path) {
    next()
    return
  }

  // Return to Home sweeps Right -> Left; moving to other pages sweeps Left -> Right
  const direction = to.path === '/' ? 'rtl' : 'ltr'
  triggerPageSwipe(direction, () => {
    next()
  })
})

export default router
