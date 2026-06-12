<template>
  <div class="robot-view flex h-full">
    <!-- 左侧：AI 会话列表 -->
    <aside class="session-sidebar">
      <div class="flex-between px-4 py-3 border-b border-gray-100">
        <span class="text-sm font-bold">AI 对话</span>
        <n-button size="tiny" type="primary" @click="newSession">＋ 新对话</n-button>
      </div>
      <div class="session-list">
        <div
          v-for="sess in sessions"
          :key="sess.id"
          class="sess-item"
          :class="{ active: sess.id === activeSessionId }"
          @click="selectSession(sess.id)"
        >
          <div class="sess-name truncate">{{ sess.title }}</div>
          <div class="sess-preview truncate">{{ sess.lastMessage || '开始新的AI对话...' }}</div>
          <n-tag size="tiny" :bordered="false" type="info">{{ sess.model }}</n-tag>
        </div>
      </div>
    </aside>

    <!-- 右侧：AI 聊天主体 -->
    <section class="flex-1 flex flex-col min-w-0">
      <!-- 模型工具栏 -->
      <div class="model-toolbar flex items-center gap-5 px-5 py-2 border-b border-gray-100">
        <n-dropdown :options="modelOptions" @select="selectModel">
          <n-button size="small" quaternary>
            🤖 {{ currentModel }} ▾
          </n-button>
        </n-dropdown>
        <div class="flex items-center gap-2 text-xs text-gray-400">
          <span>Temperature</span>
          <n-slider v-model:value="temperature" :min="0" :max="100" :step="1" style="width: 80px" />
          <span class="text-gray-700 font-medium">{{ (temperature / 100).toFixed(1) }}</span>
        </div>
      </div>

      <!-- 消息区域 -->
      <div class="msg-area flex-1 overflow-y-auto px-6 py-4" ref="msgAreaRef">
        <div v-if="messages.length === 0" class="flex-center h-full text-gray-400">
          <div class="text-center">
            <div class="text-5xl mb-3">🤖</div>
            <div class="text-base mb-1">AI 助手已就绪</div>
            <div class="text-sm">选择模型后开始对话</div>
          </div>
        </div>

        <div v-for="msg in messages" :key="msg.id" class="ai-msg" :class="{ 'user-msg': msg.role === 'user' }">
          <div class="msg-role-bar">
            <span v-if="msg.role === 'assistant'" class="role-avatar">AI</span>
            <span>{{ msg.role === 'user' ? '你' : `Dify ${currentModel}` }} · {{ formatTime(msg.timestamp) }}</span>
          </div>
          <div class="ai-bubble" :class="{ 'user-bubble': msg.role === 'user' }">
            <div v-html="renderMarkdown(msg.content)"></div>
          </div>
        </div>

        <!-- 打字指示器 -->
        <div v-if="isTyping" class="ai-msg">
          <div class="msg-role-bar">
            <span class="role-avatar">AI</span>
            <span>正在输入...</span>
          </div>
          <div class="ai-bubble">
            <n-spin size="small" />
            <span class="ml-2 text-gray-400">思考中...</span>
          </div>
        </div>
      </div>

      <!-- 输入区域 -->
      <div class="px-6 py-3 border-t border-gray-100">
        <!-- 快捷提示词 -->
        <div class="flex gap-2 mb-2 flex-wrap">
          <n-tag
            v-for="chip in promptChips"
            :key="chip"
            size="small"
            round
            :bordered="false"
            class="cursor-pointer"
            @click="insertPrompt(chip)"
          >
            {{ chip }}
          </n-tag>
        </div>
        <div class="flex gap-2 items-end">
          <n-input
            v-model:value="inputText"
            type="textarea"
            placeholder="向 AI 助手提问... (Enter发送)"
            :autosize="{ minRows: 1, maxRows: 4 }"
            @keydown="handleKeydown"
          />
          <n-button type="primary" :disabled="!inputText.trim() || isTyping" @click="sendMessage">
            发送
          </n-button>
        </div>
        <div class="flex-between mt-1 text-xs text-gray-400">
          <span>📊 Tokens: {{ tokenUsed }} / 8000</span>
          <span>Enter 发送，Shift+Enter 换行</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'
import { useMessage } from 'naive-ui'
import { difyService } from '@/services/dify'

const msg = useMessage()

interface AIMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

interface RobotSession {
  id: string
  difyConversationId: string
  title: string
  model: string
  lastMessage?: string
  lastMessageTime?: number
}

const sessions = ref<RobotSession[]>([
  { id: 'rs-1', difyConversationId: '', title: 'IM架构设计讨论', model: 'GPT-4o', lastMessage: '基于Tauri 2的架构方案...' },
  { id: 'rs-2', difyConversationId: '', title: '代码审查助手', model: 'Claude 3.5', lastMessage: '审查ChatWindow组件...' },
  { id: 'rs-3', difyConversationId: '', title: 'API文档生成', model: 'GPT-4o', lastMessage: '根据接口定义生成文档...' },
])

const activeSessionId = ref('rs-1')
const messages = ref<AIMessage[]>([])
const inputText = ref('')
const currentModel = ref('GPT-4o')
const temperature = ref(70)
const isTyping = ref(false)
const tokenUsed = ref(0)
const msgAreaRef = ref<HTMLElement>()

const promptChips = ['💡 总结对话', '📝 生成文档', '🔍 代码分析', '🐛 Bug修复', '✨ 优化建议']

const modelOptions = [
  { label: 'GPT-4o (Dify)', key: 'GPT-4o' },
  { label: 'Claude 3.5 Sonnet (Dify)', key: 'Claude 3.5' },
  { label: 'Gemini Pro (Dify)', key: 'Gemini Pro' },
]

/** 选择会话 */
function selectSession(id: string) {
  activeSessionId.value = id
  // 模拟加载历史消息
  messages.value = []
}

/** 新建会话 */
function newSession() {
  const sess: RobotSession = {
    id: `rs-${Date.now()}`,
    difyConversationId: '',
    title: `新对话 ${sessions.value.length + 1}`,
    model: currentModel.value,
  }
  sessions.value.unshift(sess)
  activeSessionId.value = sess.id
  messages.value = []
}

/** 选择模型 */
function selectModel(key: string) {
  currentModel.value = key
}

/** 插入快捷提示词 */
function insertPrompt(text: string) {
  inputText.value = text
}

/** 键盘事件 */
function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    sendMessage()
  }
}

/**
 * 发送消息
 * 优先尝试 Dify API，失败则回退到模拟回复
 */
async function sendMessage() {
  const text = inputText.value.trim()
  if (!text || isTyping.value) return

  // 添加用户消息
  const userMsg: AIMessage = {
    id: `msg-${Date.now()}`,
    role: 'user',
    content: text,
    timestamp: Date.now(),
  }
  messages.value.push(userMsg)
  tokenUsed.value += text.length
  inputText.value = ''
  isTyping.value = true

  // 尝试 Dify API 流式调用
  try {
    const difyApiKey = localStorage.getItem('dify-api-key')
    if (difyApiKey) {
      difyService.setApiKey(difyApiKey)
      let answer = ''

      await difyService.chatStream(
        {
          inputs: {},
          query: text,
          response_mode: 'streaming',
          conversation_id: sessions.value.find((s) => s.id === activeSessionId.value)?.difyConversationId || '',
          user: 'im-plus-user',
        },
        (event) => {
          if (event.answer) {
            answer += event.answer
            // 更新或添加 AI 消息
            const lastMsg = messages.value[messages.value.length - 1]
            if (lastMsg && lastMsg.role === 'assistant' && lastMsg.id === 'streaming') {
              lastMsg.content = answer
            } else {
              messages.value.push({
                id: 'streaming',
                role: 'assistant',
                content: answer,
                timestamp: Date.now(),
              })
            }
          }
          if (event.conversation_id) {
            const sess = sessions.value.find((s) => s.id === activeSessionId.value)
            if (sess) sess.difyConversationId = event.conversation_id
          }
        },
        () => {
          isTyping.value = false
          // 给流式消息一个最终ID
          const streamMsg = messages.value.find((m) => m.id === 'streaming')
          if (streamMsg) streamMsg.id = `msg-ai-${Date.now()}`
        },
        () => {
          isTyping.value = false
        }
      )
      return
    }
  } catch {
    // Dify API 失败，回退模拟
  }

  // 模拟回复
  setTimeout(() => {
    messages.value.push({
      id: `msg-ai-${Date.now()}`,
      role: 'assistant',
      content: `关于「${text.substring(0, 30)}${text.length > 30 ? '...' : ''}」，以下是我的分析：\n\n1. 这是一个很好的切入点\n2. 建议从数据层开始梳理\n3. 推荐使用 TypeScript 严格模式\n\n如需更详细的分析，请提供更多上下文信息。`,
      timestamp: Date.now(),
    })
    tokenUsed.value += 120
    isTyping.value = false
  }, 1500)
}

/** 简单 Markdown 渲染 */
function renderMarkdown(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code style="background:rgba(51,112,255,0.08);color:#3370FF;padding:2px 6px;border-radius:4px;font-size:13px;">$1</code>')
    .replace(/\n/g, '<br>')
}

/** 格式化时间 */
function formatTime(ts: number): string {
  const d = new Date(ts)
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

/** 自动滚动 */
watch(
  () => messages.value.length,
  () => {
    nextTick(() => {
      if (msgAreaRef.value) {
        msgAreaRef.value.scrollTop = msgAreaRef.value.scrollHeight
      }
    })
  }
)
</script>

<style scoped>
.session-sidebar {
  width: 260px;
  min-width: 260px;
  border-right: 1px solid #e5e6eb;
  background: white;
  display: flex;
  flex-direction: column;
}

.session-list {
  flex: 1;
  overflow-y: auto;
}

.sess-item {
  padding: 12px 16px;
  cursor: pointer;
  border-bottom: 1px solid #f2f3f5;
  border-left: 3px solid transparent;
  transition: all 0.15s;
}

.sess-item:hover {
  background: #f7f8fa;
}

.sess-item.active {
  background: rgba(51, 112, 255, 0.06);
  border-left-color: #3370ff;
}

.sess-name {
  font-size: 13px;
  font-weight: 500;
  color: #1d2129;
  margin-bottom: 4px;
}

.sess-preview {
  font-size: 11px;
  color: #c9cdd4;
  margin-bottom: 4px;
}

.msg-area {
  background: #f7f8fa;
}

.ai-msg {
  max-width: 80%;
  margin-bottom: 18px;
}

.ai-msg.user-msg {
  margin-left: auto;
}

.msg-role-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #86909c;
  margin-bottom: 6px;
}

.ai-msg.user-msg .msg-role-bar {
  justify-content: flex-end;
}

.role-avatar {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3370ff, #6b8cf5);
  color: white;
  font-size: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

.ai-bubble {
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.7;
  background: white;
  border: 1px solid #e5e6eb;
  border-top-left-radius: 4px;
}

.user-bubble {
  background: #3370ff;
  color: white;
  border: none;
  border-top-right-radius: 4px;
  border-top-left-radius: 12px;
}
</style>
