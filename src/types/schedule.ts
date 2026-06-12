/** 日程事件分类枚举 */
export enum EventCategory {
  WORK = 'work',
  PERSONAL = 'personal',
  STUDY = 'study',
  MEETING = 'meeting',
  REMINDER = 'reminder',
  OTHER = 'other',
}

/** 提醒配置 */
export interface ReminderConfig {
  id: string
  minutesBefore: number
  method: 'notification' | 'sound' | 'email' | 'all'
  enabled: boolean
}

/** 重复频率 */
export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly'

/** 重复规则 */
export interface RecurrenceRule {
  frequency: RecurrenceFrequency
  interval: number
  until?: string
  count?: number
  byDay?: number[]
  byMonthDay?: number[]
}

/** 日程事件 */
export interface ScheduleEvent {
  id: string
  title: string
  description?: string
  startTime: string
  endTime: string
  location?: string
  category: EventCategory
  color?: string
  reminders: ReminderConfig[]
  recurrence?: RecurrenceRule
  isAllDay: boolean
  participants?: { userId: string; userName: string; role: string }[]
  createdAt: string
  updatedAt: string
}
