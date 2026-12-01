import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from './stores/auth'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: { name: 'tasks' } },
    { path: '/login', name: 'login', component: () => import('./views/LoginView.vue') },
    { path: '/tasks', name: 'tasks', component: () => import('./views/TasksView.vue'), meta: { requiresAuth: true } },
    { path: '/:pathMatch(.*)*', redirect: { name: 'tasks' } },
  ],
})

router.beforeEach(async to => {
  const authenticated = await useAuthStore().restore()
  if (to.meta.requiresAuth && !authenticated) return { name: 'login', replace: true }
  if (to.name === 'login' && authenticated) return { name: 'tasks', replace: true }
})
