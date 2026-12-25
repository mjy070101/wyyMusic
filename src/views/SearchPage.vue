<script setup>
import { ref, watch, onMounted } from 'vue'
import { fetchHotSearch, fetchSearchSongs } from '../api/music'

const props = defineProps({
  // 当前搜索的关键词，为空时显示热门搜索与搜索历史
  keyword: {
    type: String,
    default: '',
  },
})
const emit = defineEmits(['search', 'play'])

// 搜索历史本地存储 key
const HISTORY_KEY = 'wyy_search_history'

// 热门搜索词
const hotWords = ref([])
const hotLoading = ref(true)

// 搜索历史
const history = ref([])

// 搜索结果
const songs = ref([])
const loading = ref(false)
const error = ref('')

// 读取搜索历史
function loadHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
    history.value = Array.isArray(saved) ? saved : []
  } catch (e) {
    history.value = []
  }
}

// 记录搜索历史（最新在前）
function addHistory(word) {
  history.value = [word, ...history.value].slice(0, 12)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.value))
}

// 加载搜索结果
async function loadSongs(word) {
  loading.value = true
  error.value = ''
  try {
    songs.value = await fetchSearchSongs(word)
  } catch (e) {
    error.value = '搜索失败，请稍后重试'
    songs.value = []
  } finally {
    loading.value = false
  }
}

// 点击标签搜索
function handleTagClick(word) {
  emit('search', word)
}

onMounted(async () => {
  loadHistory()
  // 如果是直接带关键词进入（如点击标签），立即搜索
  if (props.keyword) {
    addHistory(props.keyword)
    loadSongs(props.keyword)
  }
  try {
    hotWords.value = (await fetchHotSearch()).slice(0, 10)
  } catch (e) {
    hotWords.value = []
  } finally {
    hotLoading.value = false
  }
})

// 关键词变化时重新搜索
watch(
  () => props.keyword,
  (kw) => {
    if (kw) {
      addHistory(kw)
      loadSongs(kw)
    }
  }
)
</script>

<template>
  <div class="search-page">
    <!-- 未搜索时：热门搜索 + 搜索历史 -->
    <template v-if="!keyword">
      <h3 class="block-title">热门搜索</h3>
      <div v-if="!hotLoading" class="tags">
        <button v-for="word in hotWords" :key="word" class="tag" @click="handleTagClick(word)">
          {{ word }}
        </button>
      </div>

      <h3 class="block-title history-title">搜索历史</h3>
      <div v-if="history.length" class="tags">
        <button v-for="(word, index) in history" :key="`${word}-${index}`" class="tag" @click="handleTagClick(word)">
          {{ word }}
        </button>
      </div>
      <p v-else class="empty-hint">暂无搜索历史</p>
    </template>

    <!-- 搜索结果 -->
    <template v-else>
      <h3 class="block-title">搜索 “{{ keyword }}” 的结果</h3>

      <p v-if="loading" class="empty">搜索中...</p>
      <p v-else-if="error" class="empty">{{ error }}</p>
      <p v-else-if="!songs.length" class="empty">没有找到相关歌曲</p>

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
    </template>
  </div>
</template>

<style scoped>
.search-page {
  padding: 24px 28px 32px;
}

.block-title {
  font-size: 16px;
  font-weight: 400;
  color: #666;
}

.history-title {
  margin-top: 40px;
}

.tags {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.tag {
  height: 38px;
  padding: 0 18px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fff;
  font-size: 14px;
  color: #333;
  transition: border-color 0.2s, color 0.2s;
}

.tag:hover {
  border-color: #e13c39;
  color: #e13c39;
}

.empty-hint {
  margin-top: 16px;
  font-size: 13px;
  color: #999;
}

/* 搜索结果表格 */
.table {
  margin-top: 20px;
}

.row {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 130px 56px;
  align-items: center;
  gap: 10px;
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
