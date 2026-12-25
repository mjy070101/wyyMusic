<script setup>
import { ref, computed, onMounted } from 'vue'
import { fetchTopPlaylists } from '../api/music'

const emit = defineEmits(['select'])

// 分类列表
const categories = ['全部', '华语', '流行', '摇滚', '民谣', '电子', '说唱', '轻音乐', '古典', '爵士', '影视原声']

// 当前分类与页码
const cat = ref('全部')
const page = ref(1)
const limit = 15

// 歌单列表数据
const playlists = ref([])
const total = ref(0)
const loading = ref(true)
const error = ref('')

// 总页数
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / limit)))

// 加载歌单列表（分类 / 分页）
async function loadPlaylists() {
  loading.value = true
  error.value = ''
  try {
    const data = await fetchTopPlaylists({
      limit,
      offset: (page.value - 1) * limit,
      cat: cat.value,
    })
    playlists.value = data.playlists
    total.value = data.total
  } catch (e) {
    error.value = '歌单加载失败，请稍后重试'
    playlists.value = []
  } finally {
    loading.value = false
  }
}

// 切换分类
function selectCat(name) {
  if (cat.value === name) return
  cat.value = name
  page.value = 1
  loadPlaylists()
}

// 翻页
function goPage(target) {
  if (target < 1 || target > totalPages.value || target === page.value) return
  page.value = target
  loadPlaylists()
}

onMounted(loadPlaylists)
</script>

<template>
  <section class="square">
    <h2 class="page-title">推荐歌单</h2>
    <p class="page-subtitle">根据你的音乐口味，为你推荐好歌单</p>

    <!-- 分类 -->
    <div class="categories">
      <button
        v-for="item in categories"
        :key="item"
        class="category"
        :class="{ active: cat === item }"
        @click="selectCat(item)"
      >
        {{ item }}
      </button>
    </div>

    <p v-if="loading" class="empty">加载中...</p>
    <p v-else-if="error" class="empty">{{ error }}</p>
    <p v-else-if="!playlists.length" class="empty">暂无歌单</p>

    <template v-else>
      <div class="playlist-grid">
        <div v-for="item in playlists" :key="item.id" class="playlist-card" @click="emit('select', item)">
          <div class="playlist-cover">
            <img :src="item.cover" :alt="item.name" loading="lazy" />
            <span class="play-count">{{ item.playCount }}</span>
          </div>
          <p class="playlist-title">{{ item.name }}</p>
        </div>
      </div>

      <!-- 分页 -->
      <div v-if="totalPages > 1" class="pagination">
        <button class="page-btn" :disabled="page === 1" @click="goPage(page - 1)">上一页</button>
        <span class="page-info">第 {{ page }} / {{ totalPages }} 页</span>
        <button class="page-btn" :disabled="page === totalPages" @click="goPage(page + 1)">下一页</button>
      </div>
    </template>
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

/* 分类 */
.categories {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.category {
  height: 30px;
  padding: 0 14px;
  border-radius: 15px;
  background: #f5f5f5;
  font-size: 13px;
  color: #555;
  transition: background 0.2s, color 0.2s;
}

.category:hover {
  background: #ececec;
  color: #333;
}

.category.active {
  background: #fdecec;
  color: #e13c39;
  font-weight: 600;
}

.playlist-grid {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 20px;
}

.playlist-card {
  cursor: pointer;
}

.playlist-cover {
  position: relative;
  aspect-ratio: 1 / 1;
  border-radius: 8px;
  overflow: hidden;
  background: #f0f0f0;
  transition: transform 0.2s, box-shadow 0.2s;
}

.playlist-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.playlist-card:hover .playlist-cover {
  transform: translateY(-4px);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.15);
}

.play-count {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  color: #fff;
  background: rgba(0, 0, 0, 0.4);
}

.playlist-title {
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.5;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 分页 */
.pagination {
  margin-top: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.page-btn {
  height: 32px;
  padding: 0 16px;
  border-radius: 16px;
  background: #f5f5f5;
  font-size: 13px;
  color: #333;
  transition: background 0.2s, color 0.2s;
}

.page-btn:hover:not(:disabled) {
  background: #e13c39;
  color: #fff;
}

.page-btn:disabled {
  color: #bbb;
  cursor: not-allowed;
}

.page-info {
  font-size: 13px;
  color: #666;
}

.empty {
  padding: 60px 0;
  text-align: center;
  font-size: 14px;
  color: #999;
}
</style>
