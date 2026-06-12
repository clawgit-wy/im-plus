/** 消息类型枚举 */
export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  FILE = 'file',
  VOICE = 'voice',
  VIDEO = 'video',
  SYSTEM = 'system',
  REFERENCE = 'reference',
  MERGE = 'merge',
}

/** 消息状态枚举 */
export enum MessageStatus {
  SENDING = 'sending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
  RECALLED = 'recalled',
}

/** 会话类型枚举 */
export enum ConversationType {
  PRIVATE = 'private',
  GROUP = 'group',
  ROBOT = 'robot',
  AGENT = 'agent',
}

/** 媒体内容接口 */
export interface MediaContent {
  url: string
  name?: string
  size?: number
  width?: number
  height?: number
  duration?: number
}

/** 消息结构 */
export interface Message {
  id: string
  conversationId: string
  senderId: string
  senderName?: string
  senderAvatar?: string
  type: MessageType
  content: string | MediaContent
  timestamp: number
  status: MessageStatus
  replyTo?: string
  atUsers?: string[]
  metadata?: Record<string, unknown>
}

/** 会话结构 */
export interface Conversation {
  id: string
  type: ConversationType
  name: string
  avatarUrl?: string
  lastMessage?: string
  lastMessageTime?: number
  unreadCount: number
  isPinned: boolean
  isMuted: boolean
  participantIds: string[]
  /** 机器人/Agent 关联ID */
  botId?: string
}

/** 用户信息 */
export interface UserInfo {
  id: string
  username: string
  nickname: string
  email: string
  avatarUrl?: string
  status: 'online' | 'offline' | 'busy'
}

/** 登录请求 */
export interface LoginRequest {
  username: string
  password: string
}

/** 登录响应 */
export interface LoginResponse {
  token: string
  user: UserInfo
}
