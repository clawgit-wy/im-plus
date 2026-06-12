import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserInfo } from '@/types'
import { mockLogin } from '@/services/mock/auth'

export const useUserStore = defineStore('user', () => {
  /** 用户信息 */
  const userInfo = ref<UserInfo | null>(null)
  /** 认证 Token */
  const token = ref<string>(localStorage.getItem('im-plus-token') || '')
  /** 是否已登录 */
  const isLoggedIn = computed(() => !!token.value)

  /**
   * 登录
   */
  async function login(username: string, password: string) {
    const res = await mockLogin(username, password)
    token.value = res.token
    userInfo.value = res.user
    localStorage.setItem('im-plus-token', res.token)
    localStorage.setItem('im-plus-user', JSON.stringify(res.user))
  }

  /**
   * 登出
   */
  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('im-plus-token')
    localStorage.removeItem('im-plus-user')
  }

  /**
   * 从本地恢复用户信息
   */
  function restore() {
    const saved = localStorage.getItem('im-plus-user')
    if (saved) {
      try {
        userInfo.value = JSON.parse(saved)
      } catch {
        // 解析失败则忽略
      }
    }
  }

  return { userInfo, token, isLoggedIn, login, logout, restore }
})
