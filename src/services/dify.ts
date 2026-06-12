import axios from 'axios'
import type { DifyChatRequest, DifySSEEvent } from '@/types/robot'

/**
 * Dify API 服务
 * 对接 Dify 智能体平台，支持 SSE 流式输出
 */
class DifyService {
  private apiKey = ''
  private baseUrl = '/api/dify'

  /**
   * 设置 API Key
   */
  setApiKey(key: string) {
    this.apiKey = key
  }

  /**
   * 设置 API 基础 URL
   */
  setBaseUrl(url: string) {
    this.baseUrl = url
  }

  /**
   * 发送聊天消息（SSE 流式）
   * 使用 fetch + ReadableStream 实现流式读取
   */
  async chatStream(
    request: DifyChatRequest,
    onMessage: (event: DifySSEEvent) => void,
    onError?: (error: Error) => void,
    onComplete?: () => void
  ): Promise<AbortController> {
    const controller = new AbortController()

    try {
      const response = await fetch(`${this.baseUrl}/chat-messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(request),
        signal: controller.signal,
      })

      if (!response.ok) {
        throw new Error(`Dify API error: ${response.status}`)
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error('No readable stream')

      const decoder = new TextDecoder()
      let buffer = ''

      /** 解析 SSE 数据行 */
      function parseSSELines(text: string) {
        const lines = text.split('\n')
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6)) as DifySSEEvent
              onMessage(data)
            } catch {
              // 忽略解析失败的行
            }
          }
        }
      }

      /** 递归读取流 */
      async function read() {
        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            buffer += decoder.decode(value, { stream: true })
            parseSSELines(buffer)
            buffer = ''
          }
          onComplete?.()
        } catch (err) {
          if ((err as Error).name !== 'AbortError') {
            onError?.(err as Error)
          }
        }
      }

      read()
    } catch (err) {
      onError?.(err as Error)
    }

    return controller
  }

  /**
   * 发送聊天消息（阻塞模式）
   */
  async chatBlocking(request: DifyChatRequest) {
    const res = await axios.post(`${this.baseUrl}/chat-messages`, request, {
      headers: { Authorization: `Bearer ${this.apiKey}` },
    })
    return res.data
  }

  /**
   * 获取会话历史消息
   */
  async getMessages(conversationId: string, user: string) {
    const res = await axios.get(`${this.baseUrl}/messages`, {
      params: { conversation_id: conversationId, user },
      headers: { Authorization: `Bearer ${this.apiKey}` },
    })
    return res.data
  }

  /**
   * 停止生成
   */
  async stopGeneration(taskId: string, user: string) {
    await axios.post(
      `${this.baseUrl}/chat-messages/${taskId}/stop`,
      { user },
      { headers: { Authorization: `Bearer ${this.apiKey}` } }
    )
  }
}

/** Dify 服务单例 */
export const difyService = new DifyService()
