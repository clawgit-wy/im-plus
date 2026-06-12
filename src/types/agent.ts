/** Agent 平台类型 */
export type AgentPlatform = 'claude-code' | 'openclaw' | 'hermes' | 'custom'

/** Agent 运行状态 */
export type AgentStatus = 'online' | 'busy' | 'offline' | 'error'

/** Agent 任务状态 */
export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled'

/** Agent 配置 */
export interface AgentConfig {
  id: string
  name: string
  platform: AgentPlatform
  /** 可执行文件路径（本地扫描获取） */
  executablePath?: string
  /** API 端点（远程 Agent） */
  endpoint?: string
  apiKey?: string
  status: AgentStatus
  description: string
  version?: string
  /** 是否已安装（本地扫描结果） */
  isInstalled: boolean
  /** 安装路径 */
  installPath?: string
  createdAt: number
}

/** Agent 任务 */
export interface AgentTask {
  id: string
  agentId: string
  agentName: string
  prompt: string
  status: TaskStatus
  progress: number
  result?: string
  error?: string
  createdAt: number
  updatedAt: number
}

/** 本地扫描结果 */
export interface LocalAgentScanResult {
  platform: AgentPlatform
  isInstalled: boolean
  installPath?: string
  version?: string
  executablePath?: string
}
