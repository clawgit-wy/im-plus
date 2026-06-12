<template>
  <n-config-provider :theme-overrides="themeOverrides">
    <n-message-provider>
      <n-dialog-provider>
        <router-view />
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import type { GlobalThemeOverrides } from 'naive-ui'

/** 自定义主题覆盖，飞书风格 */
const themeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#3370FF',
    primaryColorHover: '#2860E8',
    primaryColorPressed: '#2458D6',
    primaryColorSuppl: '#3370FF',
    borderRadius: '8px',
    borderRadiusSmall: '6px',
    fontSize: '14px',
  },
  Button: {
    borderRadiusMedium: '8px',
    borderRadiusSmall: '6px',
  },
  Input: {
    borderRadius: '8px',
  },
}
</script>
