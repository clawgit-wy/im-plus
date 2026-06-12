<template>
  <div class="schedule-view flex h-full">
    <!-- 左侧：迷你日历 + 分类 -->
    <aside class="schedule-sidebar">
      <div class="p-4">
        <n-button type="primary" block @click="showEventModal = true">＋ 新建日程</n-button>
      </div>

      <!-- 迷你日历 -->
      <div class="px-4 pb-3">
        <div class="flex-between mb-2">
          <span class="text-sm font-medium">{{ currentMonthLabel }}</span>
          <div class="flex gap-1">
            <n-button quaternary size="tiny" @click="changeMonth(-1)">◀</n-button>
            <n-button quaternary size="tiny" @click="changeMonth(1)">▶</n-button>
          </div>
        </div>
        <n-calendar v-model:value="calendarDate" size="small" :is-date-disabled="() => false" />
      </div>

      <!-- 分类筛选 -->
      <div class="px-4 pt-2">
        <div class="text-xs text-gray-400 font-medium mb-2">我的日程分类</div>
        <div
          v-for="cat in categories"
          :key="cat.key"
          class="filter-item"
          :class="{ active: activeCategory === cat.key }"
          @click="activeCategory = cat.key"
        >
          <span class="filter-dot" :style="{ background: cat.color }"></span>
          <span class="flex-1 text-sm">{{ cat.label }}</span>
          <span class="text-xs text-gray-400">{{ cat.count }}</span>
        </div>
      </div>
    </aside>

    <!-- 中间：日历主体 -->
    <section class="flex-1 flex flex-col min-w-0 p-5">
      <!-- 工具栏 -->
      <div class="flex-between mb-4">
        <div class="flex items-center gap-3">
          <span class="text-lg font-bold">{{ currentMonthLabel }}</span>
          <n-button size="small" @click="goToday">今天</n-button>
        </div>
        <n-radio-group v-model:value="viewMode" size="small">
          <n-radio-button value="day">日</n-radio-button>
          <n-radio-button value="week">周</n-radio-button>
          <n-radio-button value="month">月</n-radio-button>
          <n-radio-button value="agenda">列表</n-radio-button>
        </n-radio-group>
      </div>

      <!-- 事件列表 -->
      <div class="flex-1 overflow-y-auto">
        <div v-if="events.length === 0" class="flex-center h-full text-gray-400">
          <div class="text-center">
            <div class="text-4xl mb-3">📅</div>
            <div>暂无日程安排</div>
          </div>
        </div>
        <div v-else>
          <div
            v-for="evt in events"
            :key="evt.id"
            class="event-card"
            @click="selectedEvent = evt"
          >
            <div class="event-color-bar" :style="{ background: evt.color || '#3370FF' }"></div>
            <div class="flex-1 min-w-0">
              <div class="font-medium text-sm">{{ evt.title }}</div>
              <div class="text-xs text-gray-400 mt-1">
                {{ formatEventTime(evt) }}
                <span v-if="evt.location"> · {{ evt.location }}</span>
              </div>
            </div>
            <n-tag :type="categoryTagType(evt.category)" size="tiny">
              {{ categoryLabel(evt.category) }}
            </n-tag>
          </div>
        </div>
      </div>
    </section>

    <!-- 右侧：事件详情 -->
    <aside v-if="selectedEvent" class="detail-drawer">
      <div class="flex-between mb-4">
        <span class="font-bold">日程详情</span>
        <n-button quaternary size="tiny" @click="selectedEvent = null">✕</n-button>
      </div>
      <h3 class="text-base font-bold mb-3">{{ selectedEvent.title }}</h3>
      <div class="space-y-2 text-sm text-gray-600">
        <div>🕐 {{ formatEventTime(selectedEvent) }}</div>
        <div v-if="selectedEvent.location">📍 {{ selectedEvent.location }}</div>
        <div v-if="selectedEvent.description">📝 {{ selectedEvent.description }}</div>
        <div>
          🏷️
          <n-tag :type="categoryTagType(selectedEvent.category)" size="small">
            {{ categoryLabel(selectedEvent.category) }}
          </n-tag>
        </div>
      </div>
    </aside>

    <!-- 新建日程弹窗 -->
    <n-modal v-model:show="showEventModal" preset="card" title="新建日程" style="width: 480px">
      <n-form :model="eventForm" label-placement="left" label-width="80">
        <n-form-item label="标题">
          <n-input v-model:value="eventForm.title" placeholder="输入日程标题" />
        </n-form-item>
        <n-form-item label="时间">
          <n-date-picker v-model:value="eventForm.timeRange" type="datetimerange" clearable />
        </n-form-item>
        <n-form-item label="地点">
          <n-input v-model:value="eventForm.location" placeholder="输入地点" />
        </n-form-item>
        <n-form-item label="分类">
          <n-select v-model:value="eventForm.category" :options="categoryOptions" />
        </n-form-item>
        <n-form-item label="描述">
          <n-input v-model:value="eventForm.description" type="textarea" :rows="3" placeholder="输入描述" />
        </n-form-item>
      </n-form>
      <template #footer>
        <div class="flex justify-end gap-2">
          <n-button @click="showEventModal = false">取消</n-button>
          <n-button type="primary" @click="createEvent">创建</n-button>
        </div>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { ScheduleEvent } from '@/types/schedule'
import { EventCategory } from '@/types/schedule'
import { mockScheduleEvents } from '@/services/mock/schedule'

const calendarDate = ref(Date.now())
const viewMode = ref('month')
const activeCategory = ref('all')
const events = ref<ScheduleEvent[]>([])
const selectedEvent = ref<ScheduleEvent | null>(null)
const showEventModal = ref(false)

const eventForm = ref({
  title: '',
  timeRange: null as [number, number] | null,
  location: '',
  category: 'work',
  description: '',
})

const categories = [
  { key: 'all', label: '全部', color: '#3370FF', count: 0 },
  { key: 'work', label: '工作', color: '#3370FF', count: 3 },
  { key: 'meeting', label: '会议', color: '#FF9500', count: 2 },
  { key: 'study', label: '学习', color: '#7C3AED', count: 1 },
  { key: 'personal', label: '生活', color: '#34C759', count: 0 },
]

const categoryOptions = categories
  .filter((c) => c.key !== 'all')
  .map((c) => ({ label: c.label, value: c.key }))

const currentMonthLabel = computed(() => {
  const d = new Date(calendarDate.value)
  return `${d.getFullYear()}年${d.getMonth() + 1}月`
})

onMounted(async () => {
  events.value = await mockScheduleEvents()
  categories[0].count = events.value.length
})

function changeMonth(delta: number) {
  const d = new Date(calendarDate.value)
  d.setMonth(d.getMonth() + delta)
  calendarDate.value = d.getTime()
}

function goToday() {
  calendarDate.value = Date.now()
}

function formatEventTime(evt: ScheduleEvent): string {
  const start = new Date(evt.startTime)
  const end = new Date(evt.endTime)
  const fmt = (d: Date) =>
    `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d
      .getMinutes()
      .toString()
      .padStart(2, '0')}`
  return `${fmt(start)} - ${fmt(end)}`
}

function categoryLabel(cat: EventCategory): string {
  const map: Record<string, string> = {
    work: '工作',
    meeting: '会议',
    study: '学习',
    personal: '生活',
    reminder: '提醒',
    other: '其他',
  }
  return map[cat] || cat
}

function categoryTagType(cat: EventCategory): 'info' | 'warning' | 'success' | 'error' | 'default' {
  const map: Record<string, 'info' | 'warning' | 'success' | 'default'> = {
    work: 'info',
    meeting: 'warning',
    study: 'default',
    personal: 'success',
  }
  return map[cat] || 'default'
}

/**
 * 创建日程事件
 */
function createEvent() {
  if (!eventForm.value.title.trim()) return
  showEventModal.value = false
  // 模拟创建
  events.value.push({
    id: `evt-${Date.now()}`,
    title: eventForm.value.title,
    description: eventForm.value.description || undefined,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 3600000).toISOString(),
    location: eventForm.value.location || undefined,
    category: eventForm.value.category as EventCategory,
    color: '#3370FF',
    reminders: [],
    isAllDay: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })
  eventForm.value = { title: '', timeRange: null, location: '', category: 'work', description: '' }
}
</script>

<style scoped>
.schedule-sidebar {
  width: 240px;
  min-width: 240px;
  border-right: 1px solid #e5e6eb;
  background: white;
  overflow-y: auto;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.15s;
  margin-bottom: 2px;
}

.filter-item:hover {
  background: #f7f8fa;
}

.filter-item.active {
  background: rgba(51, 112, 255, 0.08);
}

.filter-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.event-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: white;
  border: 1px solid #e5e6eb;
  border-radius: 8px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.15s;
}

.event-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.event-color-bar {
  width: 4px;
  height: 36px;
  border-radius: 2px;
  flex-shrink: 0;
}

.detail-drawer {
  width: 300px;
  min-width: 300px;
  border-left: 1px solid #e5e6eb;
  background: white;
  padding: 20px;
  overflow-y: auto;
}
</style>
