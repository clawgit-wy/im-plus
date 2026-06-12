import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { AgentConfig, AgentTask } from '@/types/agent'
import { AgentStatus, TaskStatus } from '@/types/agent'
import type { AgentPlatform } from '@/types/agent'

export const useAgentStore = defineStore('agent', () => {
  /** Agent 列表 */
  const agents = ref<AgentConfig[]>([])
  /** 任务列表 */
  const tasks = ref<AgentTask[]>([])
  /** 是否正在扫描 */
  const isScanning = ref(false)

  /**
   * 扫描本地已安装的智能体
   *
   * 优先调用 Tauri 后端 scan_local_agents 命令进行真实扫描，
   * 非 Tauri 环境（纯浏览器开发）下回退到模拟数据
   */
  async function scanLocalAgents() {
    isScanning.value = true
    try {
      // 尝试调用 Tauri 后端扫描
      const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
      if (isTauri) {
        try {
          const { invoke } = await import('@tauri-apps/api/core')
          const localAgents = await invoke<
            Array<{
              id: string
              name: string
              platform: string
              is_installed: boolean
              executable_path?: string
              version?: string
            }>
          >('scan_local_agents')

          agents.value = localAgents.map((a) => ({
            id: a.id,
            name: a.name,
            platform: a.platform as AgentPlatform,
            executablePath: a.executable_path,
            status: a.is_installed ? AgentStatus.ONLINE : AgentStatus.OFFLINE,
            description: getAgentDescription(a.platform),
            version: a.version,
            isInstalled: a.is_installed,
            installPath: a.executable_path,
            createdAt: Date.now(),
          }))
          return
        } catch (err) {
          console.warn('Tauri scan failed, fallback to mock:', err)
        }
      }

      // 模拟扫描本地安装的 Agent
      // 纯浏览器环境下的占位数据
      const scanResults: AgentConfig[] = [
        {
          id: 'claude-code',
          name: 'Claude Code',
          platform: 'claude-code' as AgentPlatform,
          executablePath: 'claude',
          status: AgentStatus.ONLINE,
          description: 'Anthropic 出品的智能编程助手，支持代码编写、重构、调试',
          version: '1.0.0',
          isInstalled: true,
          installPath: '/usr/local/bin/claude',
          createdAt: Date.now(),
        },
        {
          id: 'openclaw',
          name: 'OpenClaw',
          platform: 'openclaw' as AgentPlatform,
          executablePath: 'openclaw',
          status: AgentStatus.OFFLINE,
          description: '高性能自动化工具链，基于 Rust 实现的系统级自动化',
          version: '0.8.2',
          isInstalled: false,
          createdAt: Date.now(),
        },
        {
          id: 'hermes',
          name: 'Hermes',
          platform: 'hermes' as AgentPlatform,
          endpoint: 'http://localhost:8080',
          status: AgentStatus.BUSY,
          description: '消息路由与分发中枢，多模型调度与工作流编排',
          version: '2.1.0',
          isInstalled: true,
          installPath: '/usr/local/bin/hermes',
          createdAt: Date.now(),
        },
      ]
      agents.value = scanResults
    } finally {
      isScanning.value = false
    }
  }

  /**
   * 提交任务给 Agent
   */
  async function submitTask(agentId: string, prompt: string) {
    const agent = agents.value.find((a) => a.id === agentId)
    if (!agent) return

    const task: AgentTask = {
      id: `task-${Date.now()}`,
      agentId,
      agentName: agent.name,
      prompt,
      status: TaskStatus.RUNNING,
      progress: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    tasks.value.unshift(task)

    // 模拟任务进度
    simulateTaskProgress(task.id)
  }

  /**
   * 模拟任务进度更新
   */
  function simulateTaskProgress(taskId: string) {
    const interval = setInterval(() => {
      const task = tasks.value.find((t) => t.id === taskId)
      if (!task || task.status !== TaskStatus.RUNNING) {
        clearInterval(interval)
        return
      }
      task.progress = Math.min(task.progress + Math.floor(Math.random() * 15) + 5, 100)
      task.updatedAt = Date.now()

      if (task.progress >= 100) {
        task.status = TaskStatus.COMPLETED
        task.result = '任务执行完成'
      }
    }, 800)
  }

  return { agents, tasks, isScanning, scanLocalAgents, submitTask }
})

/**
 * 根据平台返回 Agent 描述
 */
function getAgentDescription(platform: string): string {
  const map: Record<string, string> = {
    'claude-code': 'Anthropic 出品的智能编程助手，支持代码编写、重构、调试',
    openclaw: '高性能自动化工具链，基于 Rust 实现的系统级自动化',
    hermes: '消息路由与分发中枢，多模型调度与工作流编排',
  }
  return map[platform] || '智能体'
}
