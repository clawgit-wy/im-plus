<template>
  <div class="tools-view p-6 overflow-y-auto h-full">
    <div class="flex-between mb-5">
      <h1 class="text-xl font-bold">IT 工具箱</h1>
      <n-input v-model:value="searchKeyword" placeholder="搜索工具..." style="width: 280px" round size="small" />
    </div>

    <!-- 分类标签 -->
    <div class="flex gap-2 mb-5 flex-wrap">
      <n-tag
        v-for="cat in categories"
        :key="cat.key"
        :type="activeCategory === cat.key ? 'primary' : 'default'"
        :bordered="activeCategory !== cat.key"
        round
        class="cursor-pointer"
        @click="activeCategory = cat.key"
      >
        {{ cat.label }}
      </n-tag>
    </div>

    <!-- 工具网格 -->
    <div class="grid grid-cols-5 gap-4">
      <div
        v-for="tool in filteredTools"
        :key="tool.name"
        class="tool-card"
        @click="openTool(tool)"
      >
        <div class="tool-icon" :style="{ background: tool.gradient }">{{ tool.icon }}</div>
        <div class="tool-name">{{ tool.name }}</div>
        <div class="tool-desc">{{ tool.desc }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface Tool {
  name: string
  icon: string
  desc: string
  category: string
  gradient: string
}

const searchKeyword = ref('')
const activeCategory = ref('all')

const categories = [
  { key: 'all', label: '全部' },
  { key: 'image', label: '图片工具' },
  { key: 'codec', label: '编解码' },
  { key: 'dev', label: '开发工具' },
  { key: 'design', label: '设计辅助' },
  { key: 'security', label: '安全相关' },
]

const tools: Tool[] = [
  { name: '截图工具', icon: '📸', desc: '区域/全屏/滚动截图', category: 'image', gradient: 'linear-gradient(135deg, #EC4899, #F43F5E)' },
  { name: '二维码生成', icon: '📱', desc: '文本/URL/名片二维码', category: 'image', gradient: 'linear-gradient(135deg, #3B82F6, #06B6D4)' },
  { name: 'JSON 格式化', icon: '🔧', desc: '美化/压缩/校验', category: 'dev', gradient: 'linear-gradient(135deg, #F59E0B, #EF4444)' },
  { name: 'Base64 编解码', icon: '🔄', desc: '文本与Base64互转', category: 'codec', gradient: 'linear-gradient(135deg, #8B5CF6, #EC4899)' },
  { name: '时间戳转换', icon: '⏰', desc: '时间戳↔日期互转', category: 'dev', gradient: 'linear-gradient(135deg, #10B981, #059669)' },
  { name: '正则表达式', icon: '✨', desc: '实时匹配测试', category: 'dev', gradient: 'linear-gradient(135deg, #6366F1, #8B5CF6)' },
  { name: '颜色选择器', icon: '🎨', desc: '取色/格式转换', category: 'design', gradient: 'linear-gradient(135deg, #F97316, #EF4444)' },
  { name: 'Markdown 编辑', icon: '📝', desc: '实时预览/导出', category: 'dev', gradient: 'linear-gradient(135deg, #14B8A6, #06B6D4)' },
  { name: '哈希计算', icon: '#️⃣', desc: 'MD5/SHA256/SM3', category: 'security', gradient: 'linear-gradient(135deg, #64748B, #475569)' },
  { name: '代码格式化', icon: '</>', desc: '多语言美化压缩', category: 'dev', gradient: 'linear-gradient(135deg, #0EA5E9, #6366F1)' },
]

const filteredTools = computed(() => {
  let list = tools
  if (activeCategory.value !== 'all') {
    list = list.filter((t) => t.category === activeCategory.value)
  }
  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    list = list.filter((t) => t.name.toLowerCase().includes(kw) || t.desc.toLowerCase().includes(kw))
  }
  return list
})

function openTool(tool: Tool) {
  alert(`打开工具: ${tool.name}\n${tool.desc}`)
}
</script>

<style scoped>
.tool-card {
  background: white;
  border: 1px solid #e5e6eb;
  border-radius: 12px;
  padding: 24px 16px;
  text-align: center;
  cursor: pointer;
  transition: all 0.25s;
}

.tool-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  border-color: transparent;
  transform: translateY(-3px);
}

.tool-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
  margin: 0 auto 12px;
}

.tool-name {
  font-size: 14px;
  font-weight: 600;
  color: #1d2129;
  margin-bottom: 4px;
}

.tool-desc {
  font-size: 12px;
  color: #86909c;
}
</style>
