<template>
  <div class="chat-view flex h-full">
    <!-- 左侧会话列表 -->
    <aside class="conv-panel">
      <div class="conv-header flex-between">
        <span class="text-base font-bold">对话</span>
        <n-button size="small" type="primary" @click="showNewConvModal = true">＋ 新建</n-button>
      </div>

      <!-- 搜索框 -->
      <div class="px-3 pb-2">
        <n-input v-model:value="chatStore.searchKeyword" placeholder="搜索会话..." size="small" round />
      </div>

      <!-- 会话列表 -->
      <div class="conv-list">
        <div
          v-for="conv in chatStore.filteredConversations"
          :key="conv.id"
          class="conv-item"
          :class="{ active: conv.id === chatStore.activeConversationId }"
          @click="chatStore.selectConversation(conv.id)"
        >
          <n-avatar :size="40" round :style="avatarStyle(conv)">
            {{ conv.name.charAt(0) }}
          </n-avatar>
          <div class="conv-info min-w-0 flex-1">
            <div class="flex-between">
              <span class="conv-name truncate">{{ conv.name }}</span>
              <span class="conv-time">{{ formatTime(conv.lastMessageTime) }}</span>
            </div>
            <div class="conv-preview truncate">
              <n-tag v-if="conv.type === 'robot'" size="tiny" type="info" :bordered="false">AI</n-tag>
              <n-tag v-else-if="conv.type === 'agent'" size="tiny" type="warning" :bordered="false">Agent</n-tag>
              {{ conv.lastMessage || '暂无消息' }}
            </div>
          </div>
          <n-badge v-if="conv.unreadCount > 0" :value="conv.unreadCount" :max="99" />
        </div>
      </div>
    </aside>

    <!-- 右侧聊天窗口 -->
    <section class="chat-main flex flex-col flex-1 min-w-0">
      <template v-if="chatStore.activeConversation">
        <!-- 聊天头部 -->
        <div class="chat-header flex-between px-5 py-3 border-b border-gray-100">
          <div class="flex items-center gap-3">
            <span class="font-medium">{{ chatStore.activeConversation.name }}</span>
            <n-tag v-if="chatStore.activeConversation.type === 'robot'" size="tiny" type="info">Dify 机器人</n-tag>
            <n-tag v-if="chatStore.activeConversation.type === 'agent'" size="tiny" type="warning">Agent</n-tag>
          </div>
          <div class="flex gap-2">
            <n-button quaternary circle size="tiny">📞</n-button>
            <n-button quaternary circle size="tiny">📹</n-button>
            <n-button quaternary circle size="tiny">📌</n-button>
          </div>
        </div>

        <!-- 消息列表 -->
        <div class="msg-list flex-1 overflow-y-auto px-5 py-3" ref="msgListRef">
          <div
            v-for="msg in chatStore.activeMessages"
            :key="msg.id"
            class="msg-row"
            :class="{ self: msg.senderId === 'self' }"
          >
            <n-avatar v-if="msg.senderId !== 'self'" :size="32" round :style="msgAvatarStyle(msg)">
              {{ msg.senderName?.charAt(0) || '?' }}
            </n-avatar>
            <div class="msg-content">
              <div v-if="msg.senderId !== 'self'" class="msg-sender">{{ msg.senderName }}</div>
              <div class="msg-bubble" :class="{ 'self-bubble': msg.senderId === 'self' }">
                {{ msg.content }}
              </div>
              <div class="msg-time">{{ formatTime(msg.timestamp) }}</div>
            </div>
            <n-avatar v-if="msg.senderId === 'self'" :size="32" round style="background: linear-gradient(135deg, #667eea, #764ba2)">
              我
            </n-avatar>
          </div>
        </div>

        <!-- 输入区域 -->
        <div class="chat-input-area border-t border-gray-100 px-5 py-3">
          <!-- 工具栏 -->
          <div class="flex gap-2 mb-2">
            <n-button quaternary size="tiny">😀</n-button>
            <n-button quaternary size="tiny">📎</n-button>
            <n-button quaternary size="tiny">🖼️</n-button>
            <n-button quaternary size="tiny">📁</n-button>
          </div>
          <div class="flex gap-2 items-end">
            <n-input
              v-model:value="inputText"
              type="textarea"
              placeholder="输入消息... (Enter发送, Shift+Enter换行)"
              :autosize="{ minRows: 1, maxRows: 4 }"
              @keydown="handleKeydown"
            />
            <n-button type="primary" :disabled="!inputText.trim()" @click="handleSend">
              发送
            </n-button>
          </div>
        </div>
      </template>

      <!-- 无会话选中 -->
      <div v-else class="flex-center h-full text-gray-400">
        <div class="text-center">
          <div class="text-5xl mb-4">💬</div>
          <div>选择一个会话开始聊天</div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, watch } from 'vue'
import { useChatStore } from '@/stores/chatStore'
import type { Conversation, Message } from '@/types'
import { ConversationType } from '@/types'

const chatStore = useChatStore()
const inputText = ref('')
const msgListRef = ref<HTMLElement>()
const showNewConvModal = ref(false)

onMounted(() => {
  chatStore.loadConversations()
})

/** 监听消息变化自动滚动到底部 */
watch(
  () => chatStore.activeMessages.length,
  () => {
    nextTick(() => {
      if (msgListRef.value) {
        msgListRef.value.scrollTop = msgListRef.value.scrollHeight
      }
    })
  }
)

/**
 * 处理键盘事件：Enter 发送，Shift+Enter 换行
 */
function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSend()
  }
}

/**
 * 发送消息
 */
function handleSend() {
  const text = inputText.value.trim()
  if (!text || !chatStore.activeConversationId) return

  chatStore.sendMessage(chatStore.activeConversationId, text)
  inputText.value = ''

  nextTick(() => {
    if (msgListRef.value) {
      msgListRef.value.scrollTop = msgListRef.value.scrollHeight
    }
  })
}

/**
 * 格式化时间
 */
function formatTime(timestamp?: number): string {
  if (!timestamp) return ''
  const d = new Date(timestamp)
  const now = new Date()
  const h = d.getHours().toString().padStart(2, '0')
  const m = d.getMinutes().toString().padStart(2, '0')

  if (d.toDateString() === now.toDateString()) {
    return `${h}:${m}`
  }
  return `${d.getMonth() + 1}/${d.getDate()} ${h}:${m}`
}

/**
 * 会话头像样式
 */
function avatarStyle(conv: Conversation): Record<string, string> {
  if (conv.type === ConversationType.ROBOT) {
    return { background: 'linear-gradient(135deg, #3370FF, #6B8CF5)' }
  }
  if (conv.type === ConversationType.AGENT) {
    return { background: 'linear-gradient(135deg, #D97706, #F59E0B)' }
  }
  if (conv.type === ConversationType.GROUP) {
    return { background: 'linear-gradient(135deg, #059669, #10B981)' }
  }
  return { background: 'linear-gradient(135deg, #667eea, #764ba2)' }
}

/**
 * 消息发送者头像样式
 */
function msgAvatarStyle(msg: Message): Record<string, string> {
  if (msg.senderId?.startsWith('bot')) {
    return { background: 'linear-gradient(135deg, #3370FF, #6B8CF5)' }
  }
  if (msg.senderId?.startsWith('agent')) {
    return { background: 'linear-gradient(135deg, #D97706, #F59E0B)' }
  }
  return { background: 'linear-gradient(135deg, #059669, #10B981)' }
}
</script>

<style scoped>
.conv-panel {
  width: 280px;
  min-width: 280px;
  border-right: 1px solid #e5e6eb;
  display: flex;
  flex-direction: column;
  background: white;
}

.conv-header {
  padding: 14px 16px;
  border-bottom: 1px solid #f2f3f5;
}

.conv-list {
  flex: 1;
  overflow-y: auto;
}

.conv-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  cursor: pointer;
  transition: background 0.15s;
  border-left: 3px solid transparent;
}

.conv-item:hover {
  background: #f7f8fa;
}

.conv-item.active {
  background: rgba(51, 112, 255, 0.06);
  border-left-color: #3370ff;
}

.conv-name {
  font-size: 13px;
  font-weight: 500;
  color: #1d2129;
}

.conv-time {
  font-size: 11px;
  color: #c9cdd4;
  flex-shrink: 0;
}

.conv-preview {
  font-size: 12px;
  color: #86909c;
  display: flex;
  align-items: center;
  gap: 4px;
}

.chat-main {
  background: white;
}

.msg-list {
  background: #f7f8fa;
}

.msg-row {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  align-items: flex-start;
}

.msg-row.self {
  flex-direction: row-reverse;
}

.msg-content {
  max-width: 60%;
}

.msg-sender {
  font-size: 11px;
  color: #86909c;
  margin-bottom: 4px;
}

.msg-bubble {
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.6;
  background: white;
  border: 1px solid #e5e6eb;
  border-top-left-radius: 4px;
  word-break: break-word;
}

.msg-bubble.self-bubble {
  background: #3370ff;
  color: white;
  border: none;
  border-top-right-radius: 4px;
  border-top-left-radius: 12px;
}

.msg-time {
  font-size: 11px;
  color: #c9cdd4;
  margin-top: 4px;
}
</style>
