import type { ScheduleEvent } from '@/types/schedule'
import { EventCategory } from '@/types/schedule'

/**
 * 模拟日程事件列表
 */
export async function mockScheduleEvents(): Promise<ScheduleEvent[]> {
  await new Promise((r) => setTimeout(r, 300))
  const today = new Date()
  const y = today.getFullYear()
  const m = today.getMonth()
  const d = today.getDate()

  return [
    {
      id: 'evt-1',
      title: '项目周会',
      description: '讨论本周开发进度和下周计划',
      startTime: new Date(y, m, d, 10, 0).toISOString(),
      endTime: new Date(y, m, d, 11, 30).toISOString(),
      location: '3号会议室',
      category: EventCategory.MEETING,
      color: '#3370FF',
      reminders: [{ id: 'r1', minutesBefore: 15, method: 'notification', enabled: true }],
      isAllDay: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'evt-2',
      title: '代码评审',
      description: '审查 ChatWindow 组件代码',
      startTime: new Date(y, m, d, 14, 0).toISOString(),
      endTime: new Date(y, m, d, 15, 0).toISOString(),
      category: EventCategory.WORK,
      color: '#34C759',
      reminders: [{ id: 'r2', minutesBefore: 10, method: 'all', enabled: true }],
      isAllDay: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'evt-3',
      title: '产品需求评审',
      startTime: new Date(y, m, d + 1, 9, 0).toISOString(),
      endTime: new Date(y, m, d + 1, 10, 30).toISOString(),
      category: EventCategory.MEETING,
      color: '#FF9500',
      reminders: [{ id: 'r3', minutesBefore: 30, method: 'notification', enabled: true }],
      isAllDay: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'evt-4',
      title: '学习 TypeScript 高级类型',
      startTime: new Date(y, m, d, 19, 0).toISOString(),
      endTime: new Date(y, m, d, 21, 0).toISOString(),
      category: EventCategory.STUDY,
      color: '#7C3AED',
      reminders: [],
      isAllDay: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ]
}
