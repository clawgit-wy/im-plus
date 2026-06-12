import type { LoginResponse } from '@/types'

/**
 * 模拟登录接口
 */
export async function mockLogin(username: string, password: string): Promise<LoginResponse> {
  // 模拟网络延迟
  await new Promise((r) => setTimeout(r, 800))

  if (!username || !password) {
    throw new Error('用户名和密码不能为空')
  }

  // 模拟验证：任意用户名密码均可登录
  return {
    token: `mock-token-${Date.now()}`,
    user: {
      id: `user-${username}`,
      username,
      nickname: username === 'admin' ? '管理员' : username,
      email: `${username}@im-plus.com`,
      avatarUrl: '',
      status: 'online',
    },
  }
}
