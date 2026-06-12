/** Dify 智能体消息角色 */
export type DifyMessageRole = 'user' | 'assistant'

/** Dify 会话 */
export interface DifyConversation {
  id: string
  name: string
  inputs: Record<string, string>
  status: 'active' | 'ended'
  created_at: number
}

/** Dify 发送消息请求 */
export interface DifyChatRequest {
  inputs: Record<string, string>
  query: string
  response_mode: 'streaming' | 'blocking'
  conversation_id: string
  user: string
}

/** Dify SSE 事件类型 */
export type DifyEventType = 'message' | 'message_end' | 'message_replace' | 'error'

/** Dify SSE 消息事件 */
export interface DifySSEEvent {
  event: DifyEventType
  message_id?: string
  conversation_id?: string
  answer?: string
  metadata?: Record<string, unknown>
  created_at?: number
}

/** 机器人会话（本地封装） */
export interface RobotSession {
  id: string
  difyConversationId: string
  title: string
  model: string
  lastMessage?: string
  lastMessageTime?: number
  createdAt: number
}

/** Dify 配置 */
export interface DifyConfig {
  apiUrl: string
  apiKey: string
  /** 默认使用的智能体类型 */
  defaultApp?: string
}
