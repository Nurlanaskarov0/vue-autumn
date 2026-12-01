<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()
const username = ref('')
const password = ref('')
const pending = ref(false)
const error = ref('')

async function signIn() {
  if (pending.value) return
  pending.value = true
  error.value = ''
  try {
    await auth.login(username.value.trim(), password.value)
    await router.replace({ name: 'tasks' })
  } catch (cause) {
    error.value = cause.status === 401 ? cause.message : 'Sign-in failed. Check your connection and browser storage, then try again.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-card" aria-labelledby="login-title">
      <div class="brand"><span>t.</span>taskly</div>
      <h1 id="login-title">Sign in to your workspace</h1>
      <p class="demo">Demo username <code>student</code><br>Demo password <code>taskly-demo</code></p>
      <form @submit.prevent="signIn">
        <label for="username">Username</label>
        <a-input id="username" v-model:value="username" autocomplete="username" required />
        <label for="password">Password</label>
        <a-input-password id="password" v-model:value="password" autocomplete="current-password" required />
        <p v-if="error || auth.notice" role="alert">{{ error || auth.notice }}</p>
        <a-button html-type="submit" type="primary" size="large" block :loading="pending">Sign in</a-button>
      </form>
    </section>
  </main>
</template>

<style scoped>
.login-page { margin: 0; width: 100%; min-height: 100vh; padding: 24px; display: grid; place-items: center; background: #f2f4ee; }
.login-card { width: min(100%, 420px); padding: clamp(24px, 5vw, 40px); border: 1px solid #d8dfd4; border-radius: 16px; background: white; }
.brand { margin: 0 0 30px; }
h1 { font-size: 28px; }
.demo { line-height: 1.8; padding: 12px 16px; background: #f2f4ee; border-radius: 8px; }
code { color: #365f4c; }
label { display: block; margin: 18px 0 6px; }
form button { margin-top: 24px; }
[role=alert] { color: #93482d; }
</style>
