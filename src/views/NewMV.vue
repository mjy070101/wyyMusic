<script setup>
import { ref, onMounted } from 'vue'
import { fetchNewMV } from '../api/music'

// 最新MV列表
const mvs = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    mvs.value = await fetchNewMV(8)
  } catch (e) {
    error.value = '最新MV加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="new-mv">
    <h2 class="page-title">最新MV</h2>
    <p class="page-subtitle">最新上线的音乐视频</p>

    <p v-if="loading" class="empty">加载中...</p>
    <p v-else-if="error" class="empty">{{ error }}</p>

    <div v-else class="mv-grid">
      <div v-for="item in mvs" :key="item.id" class="mv-card">
        <div class="mv-cover">
          <img :src="item.cover" :alt="item.name" loading="lazy" />
          <span class="play-icon">
            <svg viewBox="0 0 24 24"><path d="M9 6l10 6-10 6V6z" /></svg>
          </span>
          <span class="play-count">{{ item.playCount }}</span>
        </div>
        <p class="mv-title">{{ item.name }}</p>
        <p class="mv-artist">{{ item.artist }}</p>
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

.mv-grid {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.mv-card {
  cursor: pointer;
}

.mv-cover {
  position: relative;
  aspect-ratio: 16 / 9;
  border-radius: 8px;
  overflow: hidden;
  background: #f0f0f0;
  transition: transform 0.2s, box-shadow 0.2s;
}

.mv-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mv-card:hover .mv-cover {
  transform: translateY(-4px);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.15);
}

.play-icon {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 42px;
  height: 42px;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #fff;
  background: rgba(0, 0, 0, 0.35);
  transition: background 0.2s;
}

.mv-card:hover .play-icon {
  background: rgba(225, 60, 57, 0.85);
}

.play-icon svg {
  width: 20px;
  height: 20px;
  fill: currentColor;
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

.mv-title {
  margin-top: 8px;
  font-size: 14px;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mv-artist {
  margin-top: 4px;
  font-size: 12px;
  color: #999;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.empty {
  padding: 60px 0;
  text-align: center;
  font-size: 14px;
  color: #999;
}
</style>
