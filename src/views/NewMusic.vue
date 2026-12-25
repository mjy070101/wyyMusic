<script setup>
import { ref, onMounted } from 'vue'
import { fetchTopSongs } from '../api/music'

const emit = defineEmits(['play'])

// 地区分类（对应接口 type 参数）
const regions = [
  { label: '全部', type: 0 },
  { label: '华语', type: 7 },
  { label: '欧美', type: 96 },
  { label: '日本', type: 8 },
  { label: '韩国', type: 16 },
]

// 当前地区
const activeType = ref(0)

// 新歌列表
const songs = ref([])
const loading = ref(true)
const error = ref('')

// 加载新歌速递
async function loadSongs(type) {
  loading.value = true
  error.value = ''
  try {
    songs.value = await fetchTopSongs(type, 30)
  } catch (e) {
    error.value = '最新音乐加载失败，请稍后重试'
    songs.value = []
  } finally {
    loading.value = false
  }
}

// 切换地区
function selectRegion(type) {
  if (activeType.value === type) return
  activeType.value = type
  loadSongs(type)
}

onMounted(() => loadSongs(activeType.value))
</script>

<template>
  <section class="new-music">
    <h2 class="page-title">最新音乐</h2>
    <p class="page-subtitle">新歌首发，第一时间聆听</p>

    <!-- 地区切换 -->
    <div class="tabs">
      <button
        v-for="item in regions"
        :key="item.type"
        class="tab"
        :class="{ active: activeType === item.type }"
        @click="selectRegion(item.type)"
      >
        {{ item.label }}
      </button>
    </div>

    <p v-if="loading" class="empty">加载中...</p>
    <p v-else-if="error" class="empty">{{ error }}</p>

    <div v-else class="table">
      <div class="row header-row">
        <span class="col-index">#</span>
        <span class="col-title">标题</span>
        <span class="col-album">专辑</span>
        <span class="col-duration">时长</span>
      </div>

      <div
        v-for="(song, index) in songs"
        :key="song.id"
        class="row song-row"
        @click="emit('play', song, songs)"
      >
        <span class="col-index">{{ String(index + 1).padStart(2, '0') }}</span>

        <div class="song-main">
          <img class="song-cover" :src="song.cover" alt="" loading="lazy" />
          <div class="song-text">
            <p class="song-title">
              <span v-if="song.vip" class="vip">VIP</span>
              {{ song.name }}
            </p>
            <p class="song-artist">{{ song.artist }}</p>
          </div>
        </div>

        <span class="col-album">{{ song.album }}</span>
        <span class="col-duration">{{ song.duration }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.page-title {
  font-size: 22px;
  font-weight: 600;
  color: #222;
}

.page-subtitle {
  margin-top: 8px;
  font-size: 13px;
  color: #999;
}

/* 地区切换 */
.tabs {
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 24px;
  border-bottom: 1px solid #eee;
}

.tab {
  position: relative;
  padding: 0 2px 10px;
  font-size: 15px;
  color: #666;
  transition: color 0.2s;
}

.tab:hover {
  color: #333;
}

.tab.active {
  color: #222;
  font-weight: 600;
}

.tab.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  border-radius: 1px;
  background: #e13c39;
}

.table {
  margin-top: 12px;
}

.row {
  display: grid;
  grid-template-columns: 50px minmax(0, 1fr) 220px 70px;
  align-items: center;
  gap: 12px;
}

.header-row {
  height: 40px;
  font-size: 13px;
  color: #999;
  border-bottom: 1px solid #f0f0f0;
}

.col-index {
  padding-left: 10px;
  font-size: 13px;
  color: #999;
}

.song-row {
  height: 64px;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
  transition: background 0.2s;
}

.song-row:hover {
  background: #fafafa;
}

.song-row:hover .col-index {
  color: #e13c39;
}

.song-main {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.song-cover {
  width: 44px;
  height: 44px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
  background: #f0f0f0;
}

.song-text {
  min-width: 0;
}

.song-title {
  display: flex;
  align-items: center;
  gap: 6px;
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

.vip {
  flex-shrink: 0;
  padding: 0 3px;
  border: 1px solid rgba(225, 60, 57, 0.55);
  border-radius: 2px;
  font-size: 10px;
  line-height: 14px;
  color: #e13c39;
}

.col-album {
  font-size: 13px;
  color: #666;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.col-duration {
  font-size: 13px;
  color: #999;
  text-align: center;
}

.empty {
  padding: 60px 0;
  text-align: center;
  font-size: 14px;
  color: #999;
}
</style>
