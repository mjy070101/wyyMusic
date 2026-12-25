<script setup>
import { ref } from 'vue'

/**
 * 顶部导航栏：窗口控制按钮 + 前进后退 + 搜索框 + 换肤
 */

// 导航栏可选配色
const skinColors = [
  { name: '经典红', color: '#e13c39' },
  { name: '活力橙', color: '#f27336' },
  { name: '清新绿', color: '#1db954' },
  { name: '天空蓝', color: '#3b82f6' },
  { name: '葡萄紫', color: '#8b5cf6' },
  { name: '深空灰', color: '#333333' },
]

// 当前导航栏颜色
const currentColor = ref('#e13c39')
// 是否显示换肤色板
const showSkin = ref(false)

// 搜索框内容与后退/前进可用状态由父组件控制
defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  // 是否可以后退
  canGoBack: {
    type: Boolean,
    default: false,
  },
  // 是否可以前进
  canGoForward: {
    type: Boolean,
    default: false,
  },
})
const emit = defineEmits(['update:modelValue', 'focus', 'search', 'back', 'forward'])
</script>

<template>
  <header class="header" :style="{ background: currentColor }">
    <!-- 窗口控制按钮（红绿灯） -->
    <div class="traffic-lights">
      <span class="light red"></span>
      <span class="light yellow"></span>
      <span class="light green"></span>
    </div>

    <!-- 后退 / 前进 -->
    <div class="history">
      <button class="history-btn" title="后退" :disabled="!canGoBack" @click="emit('back')">
        <svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <button class="history-btn" title="前进" :disabled="!canGoForward" @click="emit('forward')">
        <svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg>
      </button>
    </div>

    <!-- 搜索框 -->
    <div class="search">
      <input
        :value="modelValue"
        type="text"
        placeholder="搜索音乐、视频、歌单"
        @input="emit('update:modelValue', $event.target.value)"
        @focus="emit('focus')"
        @keyup.enter="emit('search')"
      />
      <button class="search-btn" title="搜索" @click="emit('search')">
        <svg viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
      </button>
    </div>

    <!-- 换肤按钮 -->
    <div class="skin">
      <button class="skin-btn" title="换肤" @click="showSkin = !showSkin">
        <svg viewBox="0 0 24 24">
          <path d="M12 3a9 9 0 0 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A4.6 4.6 0 0 0 22 9.8C22 6 17.5 3 12 3z" />
          <circle cx="7.5" cy="11.5" r="1.2" />
          <circle cx="10.5" cy="7.5" r="1.2" />
          <circle cx="15" cy="8" r="1.2" />
        </svg>
      </button>

      <div v-if="showSkin" class="skin-panel">
        <span
          v-for="item in skinColors"
          :key="item.name"
          class="skin-color"
          :class="{ active: currentColor === item.color }"
          :style="{ background: item.color }"
          :title="item.name"
          @click="currentColor = item.color; showSkin = false"
        ></span>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  height: 60px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 18px;
  background: #e13c39;
  color: #fff;
  flex-shrink: 0;
  user-select: none;
  transition: background 0.3s;
}

/* 红绿灯：只用三个彩色圆点，无边框 */
.traffic-lights {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.light {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.light.red {
  background: #ff5f57;
}

.light.yellow {
  background: #febc2e;
}

.light.green {
  background: #28c840;
}

.history {
  display: flex;
  align-items: center;
  gap: 4px;
}

.history-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: rgba(255, 255, 255, 0.85);
  transition: background 0.2s;
}

.history-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.18);
}

.history-btn:disabled {
  color: rgba(255, 255, 255, 0.35);
  cursor: not-allowed;
}

.history-btn svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.search {
  margin-left: auto;
  width: 260px;
  height: 34px;
  padding: 0 6px 0 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  border-radius: 17px;
  background: rgba(255, 255, 255, 0.22);
  transition: background 0.2s;
}

.search:focus-within {
  background: rgba(255, 255, 255, 0.32);
}

.search input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: #fff;
  font-size: 13px;
}

.search input::placeholder {
  color: rgba(255, 255, 255, 0.75);
}

.search-btn {
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: rgba(255, 255, 255, 0.9);
}

.search-btn:hover {
  background: rgba(255, 255, 255, 0.18);
}

.search-btn svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

/* 换肤 */
.skin {
  position: relative;
  flex-shrink: 0;
}

.skin-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: rgba(255, 255, 255, 0.9);
  transition: background 0.2s;
}

.skin-btn:hover {
  background: rgba(255, 255, 255, 0.18);
}

.skin-btn svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.skin-panel {
  position: absolute;
  top: 42px;
  right: 0;
  padding: 10px;
  display: flex;
  gap: 8px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
  z-index: 100;
}

.skin-color {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid transparent;
  transition: transform 0.2s;
}

.skin-color:hover {
  transform: scale(1.15);
}

.skin-color.active {
  outline: 2px solid #bbb;
  outline-offset: 2px;
}
</style>
