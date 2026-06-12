<template>
  <div class="agent-view p-6 overflow-y-auto h-full">
    <!-- 页面头部 -->
    <div class="flex-between mb-5">
      <h1 class="text-xl font-bold">Agent 工作台</h1>
      <div class="flex gap-3">
        <n-button type="primary" @click="showTaskModal = true">＋ 新建任务</n-button>
        <n-button :loading="agentStore.isScanning" @click="agentStore.scanLocalAgents()">🔄 扫描本地</n-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="grid grid-cols-4 gap-4 mb-6">
      <div class="stat-card">
        <div class="stat-num text-primary">{{ onlineCount }}</div>
        <div class="stat-label">在线 Agent</div>
      </div>
      <div class="stat-card">
        <div class="stat-num text-primary">{{ runningTasks }}</div>
        <div class="stat-label">运行中</div>
      </div>
      <div class="stat-card">
        <div class="stat-num text-primary">{{ completedTasks }}</div>
        <div class="stat-label">已完成</div>
      </div>
      <div class="stat-card">
        <div class="stat-num" style="color: #34c759">97%</div>
        <div class="stat-label">成功率</div>
      </div>
    </div>

    <!-- Agent 卡片网格 -->
    <div class="grid grid-cols-3 gap-4 mb-6">
      <div
        v-for="agent in agentStore.agents"
        :key="agent.id"
        class="agent-card"
        :class="agent.platform"
      >
        <div class="flex-between mb-3">
          <div class="flex items-center gap-3">
            <div class="ac-icon" :class="iconClass(agent.platform)">
              {{ platformIcon(agent.platform) }}
            </div>
            <div>
              <div class="font-medium text-sm">{{ agent.name }}</div>
              <n-tag :type="platformTagType(agent.platform)" size="tiny" :bordered="false">
                {{ agent.platform }}
              </n-tag>
            </div>
          </div>
          <div class="flex items-center gap-1 text-xs">
            <span class="status-dot" :class="statusClass(agent.status)"></span>
            <span :style="{ color: statusColor(agent.status) }">{{ statusLabel(agent.status) }}</span>
          </div>
        </div>
        <div class="text-xs text-gray-400 mb-3 line-clamp-2">{{ agent.description }}</div>
        <div class="flex-between pt-3 border-t border-gray-50">
          <span class="text-xs text-gray-400">
            {{ agent.isInstalled ? '✅ 已安装' : '❌ 未安装' }}
            <span v-if="agent.version"> · v{{ agent.version }}</span>
          </span>
          <n-button size="tiny" @click="openAgentDetail(agent)">管理</n-button>
        </div>
      </div>
    </div>

    <!-- 任务队列 -->
    <div class="task-panel">
      <div class="flex-between px-5 py-3 border-b border-gray-100">
        <span class="font-medium text-sm">📋 任务队列</span>
        <div class="flex gap-2">
          <n-button text size="tiny" @click="taskFilter = 'all'">全部</n-button>
          <n-button text size="tiny" @click="taskFilter = 'running'">运行中</n-button>
          <n-button text size="tiny" @click="taskFilter = 'completed'">已完成</n-button>
        </div>
      </div>
      <div v-if="filteredTasks.length === 0" class="py-8 text-center text-gray-400 text-sm">
        暂无任务
      </div>
      <div
        v-for="task in filteredTasks"
        :key="task.id"
        class="task-item flex items-center gap-4 px-5 py-3 border-b border-gray-50"
      >
        <div style="width: 120px">
          <n-progress
            :percentage="task.progress"
            :status="taskStatus(task.status)"
            :show-indicator="false"
            type="line"
            :height="6"
            :border-radius="3"
          />
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-sm font-medium truncate">{{ task.prompt }}</div>
          <div class="text-xs text-gray-400">{{ task.agentName }}</div>
        </div>
        <n-tag :type="taskTagType(task.status)" size="tiny">{{ taskStatusLabel(task.status) }}</n-tag>
      </div>
    </div>

    <!-- 新建任务弹窗 -->
    <n-modal v-model:show="showTaskModal" preset="card" title="新建 Agent 任务" style="width: 500px">
      <n-form :model="taskForm" label-placement="left" label-width="80">
        <n-form-item label="Agent">
          <n-select v-model:value="taskForm.agentId" :options="agentOptions" placeholder="选择 Agent" />
        </n-form-item>
        <n-form-item label="任务描述">
          <n-input v-model:value="taskForm.prompt" type="textarea" :rows="3" placeholder="输入任务指令..." />
        </n-form-item>
        <n-form-item label="优先级">
          <n-select v-model:value="taskForm.priority" :options="priorityOptions" />
        </n-form-item>
      </n-form>
      <template #footer>
        <div class="flex justify-end gap-2">
          <n-button @click="showTaskModal = false">取消</n-button>
          <n-button type="primary" @click="submitTask">提交任务</n-button>
        </div>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAgentStore } from '@/stores/agentStore'
import type { AgentConfig } from '@/types/agent'
import { AgentStatus, TaskStatus } from '@/types/agent'

const agentStore = useAgentStore()
const showTaskModal = ref(false)
const taskFilter = ref('all')

const taskForm = ref({
  agentId: '',
  prompt: '',
  priority: 'normal',
})

const priorityOptions = [
  { label: '普通', value: 'normal' },
  { label: '高优先级', value: 'high' },
  { label: '紧急', value: 'urgent' },
]

const agentOptions = computed(() =>
  agentStore.agents.map((a) => ({ label: a.name, value: a.id }))
)

const onlineCount = computed(() => agentStore.agents.filter((a) => a.status === AgentStatus.ONLINE).length)
const runningTasks = computed(() => agentStore.tasks.filter((t) => t.status === TaskStatus.RUNNING).length)
const completedTasks = computed(() => agentStore.tasks.filter((t) => t.status === TaskStatus.COMPLETED).length)

const filteredTasks = computed(() => {
  if (taskFilter.value === 'all') return agentStore.tasks
  return agentStore.tasks.filter((t) => t.status === taskFilter.value)
})

onMounted(() => {
  agentStore.scanLocalAgents()
})

function platformIcon(platform: string): string {
  const map: Record<string, string> = { 'claude-code': '⚡', openclaw: '🦀', hermes: '🔱' }
  return map[platform] || '🤖'
}

function iconClass(platform: string): string {
  const map: Record<string, string> = { 'claude-code': 'ic-claude', openclaw: 'ic-oc', hermes: 'ic-hm' }
  return map[platform] || ''
}

function platformTagType(platform: string): 'info' | 'success' | 'warning' | 'default' {
  const map: Record<string, 'info' | 'success' | 'warning'> = { 'claude-code': 'warning', openclaw: 'success', hermes: 'info' }
  return map[platform] || 'default'
}

function statusClass(status: AgentStatus): string {
  const map: Record<string, string> = { online: 'dot-online', busy: 'dot-busy', offline: 'dot-offline' }
  return map[status] || 'dot-offline'
}

function statusColor(status: AgentStatus): string {
  const map: Record<string, string> = { online: '#34C759', busy: '#FF9500', offline: '#C9CDD4' }
  return map[status] || '#C9CDD4'
}

function statusLabel(status: AgentStatus): string {
  const map: Record<string, string> = { online: '运行中', busy: '繁忙', offline: '离线', error: '错误' }
  return map[status] || '未知'
}

function taskStatus(status: TaskStatus): 'default' | 'success' | 'error' | 'warning' | 'info' {
  const map: Record<string, 'default' | 'success' | 'error' | 'info'> = {
    running: 'info',
    completed: 'success',
    failed: 'error',
    pending: 'default',
  }
  return map[status] || 'default'
}

function taskTagType(status: TaskStatus): 'info' | 'success' | 'error' | 'default' | 'warning' {
  const map: Record<string, 'info' | 'success' | 'error' | 'default' | 'warning'> = {
    running: 'info',
    completed: 'success',
    failed: 'error',
    pending: 'default',
    cancelled: 'warning',
  }
  return map[status] || 'default'
}

function taskStatusLabel(status: TaskStatus): string {
  const map: Record<string, string> = {
    pending: '排队中',
    running: '运行中',
    completed: '已完成',
    failed: '失败',
    cancelled: '已取消',
  }
  return map[status] || status
}

function openAgentDetail(agent: AgentConfig) {
  alert(`打开 ${agent.name} 管理面板\n安装路径: ${agent.installPath || '未安装'}\n版本: ${agent.version || '未知'}`)
}

function submitTask() {
  if (!taskForm.value.agentId || !taskForm.value.prompt.trim()) return
  agentStore.submitTask(taskForm.value.agentId, taskForm.value.prompt)
  showTaskModal.value = false
  taskForm.value = { agentId: '', prompt: '', priority: 'normal' }
}
</script>

<style scoped>
.stat-card {
  padding: 16px 20px;
  background: white;
  border: 1px solid #e5e6eb;
  border-radius: 12px;
  text-align: center;
}

.stat-num {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.2;
}

.stat-label {
  font-size: 12px;
  color: #86909c;
  margin-top: 4px;
}

.agent-card {
  background: white;
  border: 1px solid #e5e6eb;
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.25s;
  position: relative;
  overflow: hidden;
}

.agent-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  border-color: transparent;
  transform: translateY(-2px);
}

.ac-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
}

.ic-claude { background: linear-gradient(135deg, #D97706, #F59E0B); }
.ic-oc { background: linear-gradient(135deg, #059669, #10B981); }
.ic-hm { background: linear-gradient(135deg, #7C3AED, #A78BFA); }

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}

.dot-online { background: #34C759; box-shadow: 0 0 6px rgba(52, 199, 89, 0.4); }
.dot-busy { background: #FF9500; box-shadow: 0 0 6px rgba(255, 149, 0, 0.4); }
.dot-offline { background: #C9CDD4; }

.task-panel {
  background: white;
  border: 1px solid #e5e6eb;
  border-radius: 12px;
  overflow: hidden;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
