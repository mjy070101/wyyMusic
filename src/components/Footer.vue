<script setup>
import { computed } from 'vue'

const props = defineProps({
  // 当前播放歌曲
  song: {
    type: Object,
    default: null,
  },
  // 是否正在播放
  isPlaying: {
    type: Boolean,
    default: false,
  },
  // 当前播放进度（秒）
  currentTime: {
    type: Number,
    default: 0,
  },
  // 歌曲总时长（秒）
  duration: {
    type: Number,
    default: 0,
  },
  // 音量（0-100）
  volume: {
    type: Number,
    default: 60,
  },
})
const emit = defineEmits(['toggle-play', 'prev', 'next', 'seek', 'update-volume'])

// 播放进度百分比
const percent = computed(() =>
  props.duration ? Math.min(100, (props.currentTime / props.duration) * 100) : 0
)

// 秒数格式化为 mm:ss
function formatTime(sec) {
  const total = Math.floor(sec || 0)
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}
</script>

<template>
  <footer class="footer">
    <!-- 左侧：当前歌曲信息 -->
    <div class="player-info">
      <div class="cover">
        <img v-if="song && song.cover" :src="song.cover" alt="" />
      </div>
      <div class="song">
        <p class="song-name">{{ song ? song.name : '暂未播放' }}</p>
        <p class="song-artist">{{ song ? song.artist : '点击歌曲开始播放' }}</p>
      </div>
      <button class="icon-btn" title="喜欢">
        <svg viewBox="0 0 24 24">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </button>
    </div>

    <!-- 中间：播放控制 + 进度条 -->
    <div class="player-center">
      <div class="player-controls">
        <button class="icon-btn" title="上一首" @click="emit('prev')">
          <svg viewBox="0 0 24 24">
            <path d="M6 5v14" />
            <path d="M18 6l-9 6 9 6V6z" />
          </svg>
        </button>
        <button class="play-btn" :title="isPlaying ? '暂停' : '播放'" @click="emit('toggle-play')">
          <svg v-if="isPlaying" viewBox="0 0 24 24">
            <path d="M8 5v14M16 5v14" />
          </svg>
          <svg v-else viewBox="0 0 24 24">
            <path d="M9 6l10 6-10 6V6z" />
          </svg>
        </button>
        <button class="icon-btn" title="下一首" @click="emit('next')">
          <svg viewBox="0 0 24 24">
            <path d="M18 5v14" />
            <path d="M6 6l9 6-9 6V6z" />
          </svg>
        </button>
      </div>

      <div class="progress">
        <span class="time">{{ formatTime(currentTime) }}</span>
        <input
          class="progress-slider"
          type="range"
          min="0"
          :max="duration || 0"
          step="0.1"
          :value="currentTime"
          :style="{ '--percent': percent + '%' }"
          title="播放进度"
          @input="emit('seek', Number($event.target.value))"
        />
        <span class="time">{{ formatTime(duration) }}</span>
      </div>
    </div>

    <!-- 右侧：歌词 / 播放列表 / 音量 -->
    <div class="player-extra">
      <button class="icon-btn" title="歌词">
        <svg viewBox="0 0 24 24">
          <path d="M4 6h16M4 12h10M4 18h7" />
        </svg>
      </button>
      <button class="icon-btn" title="播放列表">
        <svg viewBox="0 0 24 24">
          <path d="M4 6h16M4 12h16M4 18h10" />
          <path d="M18 16v5M18 21l4-1" />
        </svg>
      </button>
      <button class="icon-btn" title="音量">
        <svg viewBox="0 0 24 24">
          <path d="M4 9v6h4l5 4V5L8 9H4z" />
          <path d="M16.5 8.5a5 5 0 0 1 0 7" />
        </svg>
      </button>
      <input
        class="volume-slider"
        type="range"
        min="0"
        max="100"
        :value="volume"
        title="音量"
        @input="emit('update-volume', Number($event.target.value))"
      />
    </div>
  </footer>
</template>

<style scoped>
.footer {
  height: 84px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  background: #fff;
  border-top: 1px solid #e5e5e5;
  flex-shrink: 0;
  user-select: none;
}

/* 左侧歌曲信息 */
.player-info {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.cover {
  width: 48px;
  height: 48px;
  border-radius: 6px;
  flex-shrink: 0;
  overflow: hidden;
  background: linear-gradient(135deg, #6a85b6, #bac8e0);
}

.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.song {
  min-width: 0;
}

.song-name {
  font-size: 14px;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.song-artist {
  margin-top: 4px;
  font-size: 12px;
  color: #999;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 中间播放控制 */
.player-center {
  width: 420px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.player-controls {
  display: flex;
  align-items: center;
  gap: 18px;
}

.play-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e13c39;
  color: #fff;
  transition: transform 0.2s, background 0.2s;
}

.play-btn:hover {
  background: #c9302d;
  transform: scale(1.05);
}

.play-btn svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* 进度条 */
.progress {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
}

.time {
  width: 36px;
  flex-shrink: 0;
  font-size: 11px;
  color: #999;
  text-align: center;
}

.progress-slider {
  flex: 1;
  min-width: 0;
  height: 3px;
  accent-color: #e13c39;
  cursor: pointer;
}

/* 右侧功能区 */
.player-extra {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

.icon-btn {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #666;
  transition: background 0.2s, color 0.2s;
}

.icon-btn:hover {
  background: #f2f2f2;
  color: #e13c39;
}

.icon-btn svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.volume-slider {
  width: 90px;
  height: 3px;
  accent-color: #e13c39;
  cursor: pointer;
}
</style>
