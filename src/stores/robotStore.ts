import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { DifyConfig, RobotSession } from '@/types/robot'

/**
 * 机器人状态管理
 * 管理 Dify 机器人配置和会话
 */
export const useRobotStore = defineStore('robot', () => {
  /** Dify 配置 */
  const difyConfig = ref<DifyConfig>({
    apiKey: localStorage.getItem('dify-api-key') || '',
    baseUrl: '/api/dify',
  })

  /** 机器人会话列表 */
  const sessions = ref<RobotSession[]>([])

  /** 当前活跃会话ID */
  const activeSessionId = ref<string>('')

  /** 是否正在生成回复 */
  const isGenerating = ref(false)

  /**
   * 更新 Dify 配置
   */
  function updateDifyConfig(config: Partial<DifyConfig>) {
    if (config.apiKey !== undefined) {
      difyConfig.value.apiKey = config.apiKey
      localStorage.setItem('dify-api-key', config.apiKey)
    }
    if (config.baseUrl !== undefined) {
      difyConfig.value.baseUrl = config.baseUrl
    }
  }

  /**
   * 创建新的机器人会话
   */
  function createSession(title: string, model: string): RobotSession {
    const session: RobotSession = {
      id: `rs-${Date.now()}`,
      difyConversationId: '',
      title,
      model,
      lastMessage: '',
      lastMessageTime: Date.now(),
    }
    sessions.value.unshift(session)
    activeSessionId.value = session.id
    return session
  }

  return {
    difyConfig,
    sessions,
    activeSessionId,
    isGenerating,
    updateDifyConfig,
    createSession,
  }
})
