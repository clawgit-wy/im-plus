import {
  defineConfig,
  presetUno,
  presetIcons,
  transformerDirectives,
} from 'unocss'

export default defineConfig({
  presets: [presetUno(), presetIcons()],
  transformers: [transformerDirectives()],
  theme: {
    colors: {
      primary: '#3370FF',
      'primary-hover': '#2860E8',
      'primary-active': '#2458D6',
      'primary-light': 'rgba(51, 112, 255, 0.08)',
      'primary-bg': '#E8F0FE',
      success: '#34C759',
      warning: '#FF9500',
      danger: '#F5222D',
    },
  },
  shortcuts: {
    'flex-center': 'flex items-center justify-center',
    'flex-between': 'flex items-center justify-between',
    'text-primary-c': '#1D2129',
    'text-regular': '#4E5969',
    'text-secondary': '#86909C',
    'text-tertiary': '#C9CDD4',
    'bg-body': '#F2F3F5',
    'bg-hover': '#F7F8FA',
    'border-base': '#E5E6EB',
    'border-light': '#F2F3F5',
  },
})
