import type { Conversation, Message } from '@/types'
import { ConversationType, MessageType, MessageStatus } from '@/types'

/**
 * 模拟会话列表
 */
export async function mockConversations(): Promise<Conversation[]> {
  await new Promise((r) => setTimeout(r, 300))
  return [
    {
      id: 'conv-1',
      type: ConversationType.PRIVATE,
      name: '张三',
      avatarUrl: '',
      lastMessage: '好的，明天见！',
      lastMessageTime: Date.now() - 60000,
      unreadCount: 2,
      isPinned: true,
      isMuted: false,
      participantIds: ['user-zhangsan'],
    },
    {
      id: 'conv-2',
      type: ConversationType.GROUP,
      name: '项目开发组',
      avatarUrl: '',
      lastMessage: '[李四] 代码已经提交了',
      lastMessageTime: Date.now() - 300000,
      unreadCount: 5,
      isPinned: false,
      isMuted: false,
      participantIds: ['user-lisi', 'user-wangwu'],
    },
    {
      id: 'conv-3',
      type: ConversationType.ROBOT,
      name: 'AI 助手',
      avatarUrl: '',
      lastMessage: '有什么我可以帮助你的吗？',
      lastMessageTime: Date.now() - 600000,
      unreadCount: 0,
      isPinned: false,
      isMuted: false,
      participantIds: ['bot-dify'],
      botId: 'bot-dify',
    },
    {
      id: 'conv-4',
      type: ConversationType.PRIVATE,
      name: '王五',
      avatarUrl: '',
      lastMessage: '文件已经发你了',
      lastMessageTime: Date.now() - 1800000,
      unreadCount: 0,
      isPinned: false,
      isMuted: false,
      participantIds: ['user-wangwu'],
    },
    {
      id: 'conv-5',
      type: ConversationType.AGENT,
      name: 'Claude Code',
      avatarUrl: '',
      lastMessage: '代码审查已完成，发现3个问题',
      lastMessageTime: Date.now() - 3600000,
      unreadCount: 1,
      isPinned: false,
      isMuted: false,
      participantIds: ['agent-claude-code'],
      botId: 'agent-claude-code',
    },
    {
      id: 'conv-6',
      type: ConversationType.GROUP,
      name: '设计讨论群',
      avatarUrl: '',
      lastMessage: '[赵六] 新的设计稿已上传',
      lastMessageTime: Date.now() - 7200000,
      unreadCount: 0,
      isPinned: false,
      isMuted: true,
      participantIds: ['user-zhaoliu'],
    },
  ]
}

/**
 * 模拟消息列表
 */
export async function mockMessages(conversationId: string): Promise<Message[]> {
  await new Promise((r) => setTimeout(r, 200))

  const baseMessages: Record<string, Message[]> = {
    'conv-1': [
      {
        id: 'msg-1',
        conversationId: 'conv-1',
        senderId: 'user-zhangsan',
        senderName: '张三',
        type: MessageType.TEXT,
        content: '你好，明天的会议几点开始？',
        timestamp: Date.now() - 120000,
        status: MessageStatus.READ,
      },
      {
        id: 'msg-2',
        conversationId: 'conv-1',
        senderId: 'self',
        senderName: '我',
        type: MessageType.TEXT,
        content: '上午10点，在3号会议室',
        timestamp: Date.now() - 90000,
        status: MessageStatus.SENT,
      },
      {
        id: 'msg-3',
        conversationId: 'conv-1',
        senderId: 'user-zhangsan',
        senderName: '张三',
        type: MessageType.TEXT,
        content: '好的，明天见！',
        timestamp: Date.now() - 60000,
        status: MessageStatus.READ,
      },
    ],
    'conv-3': [
      {
        id: 'msg-bot-1',
        conversationId: 'conv-3',
        senderId: 'self',
        senderName: '我',
        type: MessageType.TEXT,
        content: '你好，请帮我分析一下这个项目的架构',
        timestamp: Date.now() - 600000,
        status: MessageStatus.SENT,
      },
      {
        id: 'msg-bot-2',
        conversationId: 'conv-3',
        senderId: 'bot-dify',
        senderName: 'AI 助手',
        type: MessageType.TEXT,
        content: '有什么我可以帮助你的吗？',
        timestamp: Date.now() - 580000,
        status: MessageStatus.SENT,
      },
    ],
  }

  return (
    baseMessages[conversationId] || [
      {
        id: `msg-${conversationId}-1`,
        conversationId,
        senderId: 'self',
        senderName: '我',
        type: MessageType.TEXT,
        content: '这是一条模拟消息',
        timestamp: Date.now() - 300000,
        status: MessageStatus.SENT,
      },
    ]
  )
}
