<template>
  <n-layout has-sider class="h-screen">
    <!-- 左侧导航栏 -->
    <n-layout-sider
      bordered
      :width="216"
      :native-scrollbar="false"
      class="flex flex-col"
    >
      <!-- Logo -->
      <div class="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
        <div class="w-8 h-8 rounded-lg bg-primary flex-center text-white font-bold text-sm">
          IM
        </div>
        <span class="text-base font-bold text-gray-800">IM-Plus</span>
      </div>

      <!-- 工作台导航 -->
      <div class="px-3 pt-4 pb-1">
        <div class="text-xs text-gray-400 font-medium px-2 mb-1">工作台</div>
      </div>
      <nav class="px-3 flex-1">
        <router-link
          v-for="item in workNavItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          :class="{ active: isActive(item.path) }"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <span class="nav-label">{{ item.label }}</span>
          <n-badge v-if="item.badge" :value="item.badge" :type="item.badgeType || 'error'" />
        </router-link>
      </nav>

      <!-- 工具导航 -->
      <div class="px-3 pt-4 pb-1">
        <div class="text-xs text-gray-400 font-medium px-2 mb-1">工具</div>
      </div>
      <nav class="px-3">
        <router-link
          v-for="item in toolNavItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          :class="{ active: isActive(item.path) }"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <span class="nav-label">{{ item.label }}</span>
        </router-link>
      </nav>

      <!-- 底部用户信息 -->
      <div class="border-t border-gray-100 p-4 mt-auto">
        <div class="flex items-center gap-3">
          <n-avatar :size="36" round style="background: linear-gradient(135deg, #667eea, #764ba2)">
            {{ userInitial }}
          </n-avatar>
          <div class="min-w-0 flex-1">
            <div class="text-sm font-medium text-gray-800 truncate">{{ userName }}</div>
            <div class="text-xs text-gray-400 truncate">{{ userEmail }}</div>
          </div>
        </div>
      </div>
    </n-layout-sider>

    <!-- 右侧主内容区 -->
    <n-layout>
      <!-- 顶部搜索栏 -->
      <n-layout-header bordered class="h-14 flex items-center px-6 gap-4">
        <div class="flex-1 max-w-md">
          <n-input
            v-model:value="searchKeyword"
            placeholder="搜索消息、联系人、文件..."
            round
            size="small"
          >
            <template #prefix>
              <span class="text-gray-400">🔍</span>
            </template>
          </n-input>
        </div>
        <div class="flex items-center gap-2">
          <n-button quaternary circle size="small">🔔</n-button>
          <n-button quaternary circle size="small">📅</n-button>
        </div>
      </n-layout-header>

      <!-- 内容区 -->
      <n-layout-content class="bg-gray-50" content-style="height: calc(100vh - 56px); overflow: hidden;">
        <router-view />
      </n-layout-content>
    </n-layout>
  </n-layout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/userStore'

const route = useRoute()
const userStore = useUserStore()
const searchKeyword = ref('')

/** 工作台导航项 */
const workNavItems = [
  { path: '/chat', icon: '💬', label: '对话', badge: 5 },
  { path: '/schedule', icon: '📅', label: '日程', badge: 0 },
  { path: '/robot', icon: '🤖', label: '机器人', badge: 0 },
  { path: '/agent', icon: '⚡', label: 'Agent', badge: 3, badgeType: 'warning' as const },
]

/** 工具导航项 */
const toolNavItems = [
  { path: '/tools', icon: '🧰', label: 'IT工具箱' },
  { path: '/settings', icon: '⚙️', label: '设置' },
]

/** 判断导航项是否激活 */
function isActive(path: string): boolean {
  return route.path === path
}

/** 用户名首字母 */
const userInitial = computed(() => {
  const name = userStore.userInfo?.nickname || userStore.userInfo?.username || 'U'
  return name.charAt(0).toUpperCase()
})

/** 用户名 */
const userName = computed(() => userStore.userInfo?.nickname || '未登录')

/** 用户邮箱 */
const userEmail = computed(() => userStore.userInfo?.email || '')
</script>

<style scoped>
.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 13px;
  color: #4e5969;
  text-decoration: none;
  transition: all 0.15s;
  margin-bottom: 2px;
}

.nav-item:hover {
  background: #f7f8fa;
  color: #1d2129;
}

.nav-item.active {
  background: rgba(51, 112, 255, 0.08);
  color: #3370ff;
  font-weight: 500;
}

.nav-icon {
  font-size: 16px;
  width: 20px;
  text-align: center;
}

.nav-label {
  flex: 1;
}
</style>
