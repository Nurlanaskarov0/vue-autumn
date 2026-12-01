import { ref } from 'vue'
import { defineStore } from 'pinia'

export const TOKEN_KEY = 'sis6-taskly-token'

async function request(endpoint, options) {
  const response = await fetch('/api/auth/' + endpoint, options)
  const data = await response.json()
  if (!response.ok) {
    const error = new Error(data.message || 'Could not contact the sign-in service.')
    error.status = response.status
    throw error
  }
  return data
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref('')
  const notice = ref('')
  let timer

  function clearSession() {
    clearTimeout(timer)
    token.value = ''
    localStorage.removeItem(TOKEN_KEY)
  }

  function activate(value, expiresAt) {
    clearTimeout(timer)
    token.value = value
    timer = setTimeout(() => {
      notice.value = 'Your session expired. Sign in again to open your tasks.'
      clearSession()
    }, Math.max(0, expiresAt - Date.now()))
  }

  async function login(username, password) {
    const session = await request('login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
    localStorage.setItem(TOKEN_KEY, session.token)
    activate(session.token, session.expiresAt)
    notice.value = ''
  }

  async function restore() {
    const saved = localStorage.getItem(TOKEN_KEY)
    if (!saved) return false
    try {
      const { expiresAt } = await request('session', {
        headers: { Authorization: 'Bearer ' + saved },
      })
      if (localStorage.getItem(TOKEN_KEY) !== saved) return false
      activate(saved, expiresAt)
      return true
    } catch (error) {
      if (error.status === 401 && localStorage.getItem(TOKEN_KEY) === saved) clearSession()
      notice.value = error.status === 401 ? 'Your session ended. Please sign in again.'
        : 'Unable to verify your session. Check your connection and try again.'
      return false
    }
  }

  async function logout() {
    const value = token.value
    clearSession()
    await request('logout', { method: 'POST', headers: { Authorization: 'Bearer ' + value } })
      .catch(() => { notice.value = 'Signed out on this device. The server session will expire automatically.' })
  }

  return { token, notice, login, logout, restore }
})
