<script setup>
import { watch, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { TOKEN_KEY, useAuthStore } from './stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
watch(() => auth.token, token => {
  if (!token && route.meta.requiresAuth) router.replace({ name: 'login' })
})

function syncSession(event) {
  if (event.storageArea === localStorage && (event.key === TOKEN_KEY || event.key === null)) {
    window.location.reload()
  }
}
onMounted(() => window.addEventListener('storage', syncSession))
onUnmounted(() => window.removeEventListener('storage', syncSession))
</script>

<template>
  <a-config-provider :theme="{ token: { colorPrimary: '#356654', borderRadius: 9 } }">
    <router-view />
  </a-config-provider>
</template>
