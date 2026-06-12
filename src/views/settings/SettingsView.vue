<template>
  <div class="settings-view flex h-full">
    <!-- 左侧设置导航 -->
    <aside class="setting-nav">
      <div class="px-5 py-4 border-b border-gray-100">
        <span class="text-base font-bold">应用设置</span>
      </div>
      <div class="p-3">
        <div class="text-xs text-gray-400 font-medium px-3 py-2">基础</div>
        <div
          v-for="item in basicItems"
          :key="item.key"
          class="sn-item"
          :class="{ active: activePanel === item.key }"
          @click="activePanel = item.key"
        >
          {{ item.icon }} {{ item.label }}
        </div>

        <div class="text-xs text-gray-400 font-medium px-3 py-2 mt-3">高级</div>
        <div
          v-for="item in advancedItems"
          :key="item.key"
          class="sn-item"
          :class="{ active: activePanel === item.key }"
          @click="activePanel = item.key"
        >
          {{ item.icon }} {{ item.label }}
        </div>

        <div class="text-xs text-gray-400 font-medium px-3 py-2 mt-3">其他</div>
        <div
          class="sn-item"
          :class="{ active: activePanel === 'about' }"
          @click="activePanel = 'about'"
        >
          ℹ️ 关于 IM-Plus
        </div>
      </div>
    </aside>

    <!-- 右侧设置内容 -->
    <section class="flex-1 overflow-y-auto p-8">
      <!-- 账号与安全 -->
      <template v-if="activePanel === 'account'">
        <h2 class="text-lg font-bold mb-6">账号与安全</h2>
        <div class="setting-section">
          <div class="set-row">
            <div class="set-info">
              <div class="set-name">用户名</div>
              <div class="set-desc">显示名称，用于标识身份</div>
            </div>
            <n-input :value="userStore.userInfo?.username" style="width: 240px" size="small" />
          </div>
          <div class="set-row">
            <div class="set-info">
              <div class="set-name">邮箱地址</div>
              <div class="set-desc">用于接收通知和找回密码</div>
            </div>
            <n-input :value="userStore.userInfo?.email" style="width: 240px" size="small" />
          </div>
          <div class="set-row">
            <div class="set-info">
              <div class="set-name">两步验证 (2FA)</div>
              <div class="set-desc">启用后登录需要额外验证码</div>
            </div>
            <n-switch v-model:value="settings.twoFactor" />
          </div>
        </div>
      </template>

      <!-- 外观与主题 -->
      <template v-if="activePanel === 'appearance'">
        <h2 class="text-lg font-bold mb-6">外观与主题</h2>
        <div class="setting-section">
          <div class="set-row">
            <div class="set-info">
              <div class="set-name">界面主题</div>
              <div class="set-desc">选择适合的视觉风格</div>
            </div>
            <n-radio-group v-model:value="settings.theme" size="small">
              <n-radio-button value="light">浅色</n-radio-button>
              <n-radio-button value="dark">深色</n-radio-button>
              <n-radio-button value="auto">跟随系统</n-radio-button>
            </n-radio-group>
          </div>
          <div class="set-row">
            <div class="set-info">
              <div class="set-name">字体大小</div>
              <div class="set-desc">调整全局文字大小</div>
            </div>
            <n-select v-model:value="settings.fontSize" :options="fontSizeOptions" style="width: 160px" size="small" />
          </div>
          <div class="set-row">
            <div class="set-info">
              <div class="set-name">紧凑模式</div>
              <div class="set-desc">减少间距以显示更多内容</div>
            </div>
            <n-switch v-model:value="settings.compact" />
          </div>
        </div>
      </template>

      <!-- 消息通知 -->
      <template v-if="activePanel === 'notification'">
        <h2 class="text-lg font-bold mb-6">消息通知</h2>
        <div class="setting-section">
          <div class="set-row">
            <div class="set-info">
              <div class="set-name">启用桌面通知</div>
              <div class="set-desc">收到新消息时弹出系统通知</div>
            </div>
            <n-switch v-model:value="settings.desktopNotify" />
          </div>
          <div class="set-row">
            <div class="set-info">
              <div class="set-name">消息声音提醒</div>
              <div class="set-desc">播放提示音</div>
            </div>
            <n-switch v-model:value="settings.soundNotify" />
          </div>
        </div>
      </template>

      <!-- 快捷键 -->
      <template v-if="activePanel === 'shortcut'">
        <h2 class="text-lg font-bold mb-6">快捷键</h2>
        <div class="setting-section">
          <div class="set-row" v-for="sc in shortcuts" :key="sc.name">
            <div class="set-info">
              <div class="set-name">{{ sc.name }}</div>
            </div>
            <kbd class="kbd">{{ sc.key }}</kbd>
          </div>
        </div>
      </template>

      <!-- Agent 配置 -->
      <template v-if="activePanel === 'agent'">
        <h2 class="text-lg font-bold mb-6">Agent 配置</h2>
        <div class="setting-section">
          <h3 class="text-sm font-semibold mb-3 pb-2 border-b border-gray-50">Dify 配置</h3>
          <div class="set-row">
            <div class="set-info">
              <div class="set-name">API Endpoint</div>
              <div class="set-desc">Dify 服务端 API 地址</div>
            </div>
            <n-input v-model:value="settings.difyApiUrl" style="width: 280px" size="small" placeholder="https://api.dify.ai/v1" />
          </div>
          <div class="set-row">
            <div class="set-info">
              <div class="set-name">API Key</div>
              <div class="set-desc">用于身份认证的密钥</div>
            </div>
            <n-input v-model:value="settings.difyApiKey" type="password" show-password-on="click" style="width: 240px" size="small" placeholder="app-xxxxxx" />
          </div>

          <h3 class="text-sm font-semibold mb-3 mt-6 pb-2 border-b border-gray-50">Claude Code 配置</h3>
          <div class="set-row">
            <div class="set-info">
              <div class="set-name">Anthropic API Key</div>
              <div class="set-desc">Claude 系列模型调用凭证</div>
            </div>
            <n-input v-model:value="settings.claudeApiKey" type="password" show-password-on="click" style="width: 260px" size="small" placeholder="sk-ant-xxxxxx" />
          </div>
        </div>
      </template>

      <!-- 数据存储 -->
      <template v-if="activePanel === 'storage'">
        <h2 class="text-lg font-bold mb-6">数据存储</h2>
        <div class="setting-section">
          <div class="set-row">
            <div class="set-info">
              <div class="set-name">缓存占用空间</div>
              <div class="set-desc">图片、文件等缓存数据共 256 MB</div>
            </div>
            <n-button size="small" @click="clearCache">清除缓存</n-button>
          </div>
          <div class="set-row">
            <div class="set-info">
              <div class="set-name">自动清理过期数据</div>
              <div class="set-desc">超过 90 天未使用的文件将被自动清理</div>
            </div>
            <n-switch v-model:value="settings.autoClean" />
          </div>
        </div>
      </template>

      <!-- 关于 -->
      <template v-if="activePanel === 'about'">
        <div class="text-center py-10">
          <div class="about-logo">IM</div>
          <h3 class="text-xl font-bold mt-4">IM-Plus</h3>
          <p class="text-gray-400 text-sm mt-1">版本 1.0.0 (Build 20260611)</p>
          <div class="about-info mt-6">
            <div class="about-row"><span class="text-gray-400">技术栈</span><span>Tauri 2 + Vue 3 + TypeScript</span></div>
            <div class="about-row"><span class="text-gray-400">运行环境</span><span>Web Browser</span></div>
            <div class="about-row"><span class="text-gray-400">许可证</span><span>MIT License</span></div>
          </div>
        </div>
      </template>

      <!-- 保存按钮 -->
      <div class="mt-8 flex justify-end gap-3">
        <n-button @click="resetSettings">恢复默认</n-button>
        <n-button type="primary" @click="saveSettings">保存更改</n-button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useMessage } from 'naive-ui'
import { useUserStore } from '@/stores/userStore'

const userStore = useUserStore()
const msg = useMessage()

const activePanel = ref('account')

const settings = reactive({
  twoFactor: true,
  theme: 'light',
  fontSize: '14',
  compact: false,
  desktopNotify: true,
  soundNotify: true,
  difyApiUrl: 'https://api.dify.ai/v1',
  difyApiKey: '',
  claudeApiKey: '',
  autoClean: true,
})

const basicItems = [
  { key: 'account', icon: '👤', label: '账号与安全' },
  { key: 'appearance', icon: '🎨', label: '外观与主题' },
  { key: 'notification', icon: '🔔', label: '消息通知' },
  { key: 'shortcut', icon: '⌨️', label: '快捷键' },
]

const advancedItems = [
  { key: 'agent', icon: '⚡', label: 'Agent 配置' },
  { key: 'storage', icon: '💾', label: '数据存储' },
]

const fontSizeOptions = [
  { label: '小 (12px)', value: '12' },
  { label: '标准 (14px)', value: '14' },
  { label: '中 (15px)', value: '15' },
  { label: '大 (16px)', value: '16' },
]

const shortcuts = [
  { name: '全局搜索', key: '⌘ K' },
  { name: '新建对话', key: '⌘ N' },
  { name: '发送消息', key: 'Enter' },
  { name: '换行', key: 'Shift + Enter' },
]

function saveSettings() {
  // 保存 Dify API Key 到 localStorage
  if (settings.difyApiKey) {
    localStorage.setItem('dify-api-key', settings.difyApiKey)
  }
  msg.success('设置已保存')
}

function resetSettings() {
  msg.info('已恢复默认设置')
}

function clearCache() {
  msg.success('缓存已清除')
}
</script>

<style scoped>
.setting-nav {
  width: 220px;
  min-width: 220px;
  border-right: 1px solid #e5e6eb;
  background: white;
  overflow-y: auto;
}

.sn-item {
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 13px;
  color: #4e5969;
  cursor: pointer;
  transition: all 0.15s;
  margin-bottom: 2px;
}

.sn-item:hover {
  background: #f7f8fa;
}

.sn-item.active {
  background: rgba(51, 112, 255, 0.08);
  color: #3370ff;
  font-weight: 500;
}

.setting-section {
  max-width: 640px;
}

.set-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 0;
  border-bottom: 1px solid #f2f3f5;
}

.set-info {
  flex: 1;
}

.set-name {
  font-size: 14px;
  font-weight: 500;
  color: #1d2129;
}

.set-desc {
  font-size: 12px;
  color: #86909c;
  margin-top: 2px;
}

.kbd {
  background: #f2f3f5;
  border: 1px solid #e5e6eb;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-family: inherit;
}

.about-logo {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: linear-gradient(135deg, #3370ff, #6b8cf5);
  color: white;
  font-size: 22px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.about-info {
  display: inline-block;
  background: #f7f8fa;
  border-radius: 8px;
  padding: 16px 24px;
  text-align: left;
  min-width: 300px;
}

.about-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  font-size: 13px;
}
</style>
