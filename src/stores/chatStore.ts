import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Conversation, Message } from '@/types'
import { ConversationType, MessageType, MessageStatus } from '@/types'
import { mockConversations, mockMessages } from '@/services/mock/chat'

export const useChatStore = defineStore('chat', () => {
  /** 会话列表 */
  const conversations = ref<Conversation[]>([])
  /** 当前激活的会话ID */
  const activeConversationId = ref<string>('')
  /** 消息映射：conversationId -> Message[] */
  const messagesMap = ref<Map<string, Message[]>>(new Map())
  /** 搜索关键词 */
  const searchKeyword = ref('')

  /** 当前激活的会话 */
  const activeConversation = computed(() =>
    conversations.value.find((c) => c.id === activeConversationId.value)
  )

  /** 当前会话的消息列表 */
  const activeMessages = computed(() =>
    messagesMap.value.get(activeConversationId.value) || []
  )

  /** 过滤后的会话列表 */
  const filteredConversations = computed(() => {
    const list = conversations.value
    if (!searchKeyword.value) return list
    const kw = searchKeyword.value.toLowerCase()
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(kw) ||
        c.lastMessage?.toLowerCase().includes(kw)
    )
  })

  /**
   * 加载会话列表
   */
  async function loadConversations() {
    conversations.value = await mockConversations()
    if (!activeConversationId.value && conversations.value.length > 0) {
      selectConversation(conversations.value[0].id)
    }
  }

  /**
   * 选择会话
   */
  async function selectConversation(id: string) {
    activeConversationId.value = id
    if (!messagesMap.value.has(id)) {
      const msgs = await mockMessages(id)
      messagesMap.value.set(id, msgs)
    }
    // 标记已读
    const conv = conversations.value.find((c) => c.id === id)
    if (conv) conv.unreadCount = 0
  }

  /**
   * 发送消息
   */
  function sendMessage(conversationId: string, content: string) {
    const msgs = messagesMap.value.get(conversationId) || []
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId: 'self',
      senderName: '我',
      type: MessageType.TEXT,
      content,
      timestamp: Date.now(),
      status: MessageStatus.SENT,
    }
    msgs.push(newMsg)
    messagesMap.value.set(conversationId, [...msgs])

    // 更新会话最后消息
    const conv = conversations.value.find((c) => c.id === conversationId)
    if (conv) {
      conv.lastMessage = content
      conv.lastMessageTime = Date.now()
    }

    // 如果是机器人会话，模拟回复
    if (conv?.type === ConversationType.ROBOT) {
      simulateBotReply(conversationId, conv.botId)
    }
  }

  /**
   * 模拟机器人回复
   */
  function simulateBotReply(conversationId: string, _botId?: string) {
    setTimeout(() => {
      const msgs = messagesMap.value.get(conversationId) || []
      const reply: Message = {
        id: `msg-bot-${Date.now()}`,
        conversationId,
        senderId: 'bot',
        senderName: 'AI 助手',
        type: MessageType.TEXT,
        content: '收到你的消息，我正在思考中... 这是一个模拟回复。',
        timestamp: Date.now(),
        status: MessageStatus.SENT,
      }
      msgs.push(reply)
      messagesMap.value.set(conversationId, [...msgs])

      const conv = conversations.value.find((c) => c.id === conversationId)
      if (conv) {
        conv.lastMessage = reply.content
        conv.lastMessageTime = Date.now()
      }
    }, 1200)
  }

  return {
    conversations,
    activeConversationId,
    messagesMap,
    searchKeyword,
    activeConversation,
    activeMessages,
    filteredConversations,
    loadConversations,
    selectConversation,
    sendMessage,
  }
})
