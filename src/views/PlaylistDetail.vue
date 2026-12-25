<script setup>
import { ref, computed, onMounted } from 'vue'
import { fetchPlaylistDetail } from '../api/music'

const props = defineProps({
  // 当前打开的歌单（列表页传过来的概要信息）
  playlist: {
    type: Object,
    required: true,
  },
})
const emit = defineEmits(['back', 'play'])

// 选项卡
const tabs = ['歌曲', '评论', '收藏者']
const activeTab = ref('歌曲')

// 搜索关键词
const keyword = ref('')

// 歌单详情
const detail = ref(null)
const loading = ref(true)
const error = ref('')

// 加载歌单详情
onMounted(async () => {
  try {
    detail.value = await fetchPlaylistDetail(props.playlist.id)
  } catch (e) {
    error.value = '歌单加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
})

// 根据关键词过滤歌曲
const filteredSongs = computed(() => {
  const songs = detail.value?.tracks || []
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return songs
  return songs.filter(
    (item) =>
      item.name.toLowerCase().includes(kw) || item.artist.toLowerCase().includes(kw) || item.album.toLowerCase().includes(kw)
  )
})

// 切换喜欢状态
function toggleLike(song) {
  song.liked = !song.liked
}
</script>

<template>
  <div class="detail">
    <!-- 返回按钮 -->
    <button class="back-btn" @click="emit('back')">
      <svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg>
      返回推荐歌单
    </button>

    <p v-if="loading" class="empty">加载中...</p>
    <p v-else-if="error" class="empty">{{ error }}</p>

    <template v-else-if="detail">
      <!-- 歌单信息 -->
      <div class="hero">
        <div class="cover">
          <img :src="detail.cover" :alt="detail.name" />
          <span class="play-count">
            <svg viewBox="0 0 24 24"><path d="M9 6l10 6-10 6V6z" /></svg>
            {{ detail.playCount }}
          </span>
        </div>

        <div class="info">
          <h2 class="title">{{ detail.name }}</h2>
          <p v-if="detail.desc" class="desc">{{ detail.desc }}</p>

          <div class="meta">
            <img v-if="detail.avatar" class="avatar" :src="detail.avatar" alt="" />
            <span class="creator">{{ detail.creator }}</span>
            <span v-if="detail.tags" class="tags">标签：{{ detail.tags }}</span>
            <span v-if="detail.createTime" class="time">{{ detail.createTime }}</span>
          </div>

          <div class="actions">
            <button class="play-all" @click="detail.tracks.length && emit('play', detail.tracks[0], detail.tracks)">
              <svg viewBox="0 0 24 24"><path d="M9 6l10 6-10 6V6z" /></svg>
              播放全部
            </button>
            <button class="collect">
              <svg viewBox="0 0 24 24">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {{ detail.subscribedCount }}
            </button>
            <button class="more">···</button>
          </div>
        </div>
      </div>

      <!-- 选项卡 + 搜索 -->
      <div class="tabs-bar">
        <div
          v-for="tab in tabs"
          :key="tab"
          class="tab"
          :class="{ active: activeTab === tab }"
          @click="activeTab = tab"
        >
          {{ tab }}
          <span v-if="tab === '歌曲'" class="tab-count">{{ detail.trackCount }}</span>
          <span v-if="tab === '收藏者'" class="tab-count">{{ detail.subscribedCount }}</span>
        </div>

        <div class="search">
          <svg viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input v-model="keyword" type="text" placeholder="搜索" />
        </div>
      </div>

      <!-- 歌曲列表 -->
      <template v-if="activeTab === '歌曲'">
        <div v-if="filteredSongs.length" class="table">
          <div class="row header-row">
            <span class="col-index">#</span>
            <span class="col-title">标题</span>
            <span class="col-album">专辑</span>
            <span class="col-like">喜欢</span>
            <span class="col-duration">时长</span>
          </div>

          <div
            v-for="(song, index) in filteredSongs"
            :key="song.id"
            class="row song-row"
            @click="emit('play', song, filteredSongs)"
          >
            <span class="col-index">{{ String(index + 1).padStart(2, '0') }}</span>

            <div class="col-title song-main">
              <img class="song-cover" :src="song.cover" alt="" loading="lazy" />
              <div class="song-text">
                <p class="song-title">
                  <span v-if="song.vip" class="vip">VIP</span>
                  {{ song.name }}
                </p>
                <p class="song-artist">
                  <span v-if="song.vip" class="vip small">VIP</span>
                  {{ song.artist }}
                </p>
              </div>
            </div>

            <span class="col-album">{{ song.album }}</span>

            <span class="col-like">
              <button class="like-btn" :class="{ liked: song.liked }" title="喜欢" @click.stop="toggleLike(song)">
                <svg viewBox="0 0 24 24">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </button>
            </span>

            <span class="col-duration">{{ song.duration }}</span>
          </div>
        </div>
        <p v-else class="empty">没有找到相关歌曲</p>
      </template>
      <p v-else class="empty">{{ activeTab }}内容暂未开放</p>
    </template>
  </div>
</template>

<style scoped>
.detail {
  min-height: 100%;
  margin: -20px;
  padding: 14px 28px 32px;
  background: linear-gradient(180deg, #fdf1ec 0%, #fff 360px);
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #666;
  padding: 4px 10px 4px 4px;
  border-radius: 14px;
  transition: background 0.2s, color 0.2s;
}

.back-btn:hover {
  background: #f2e8e4;
  color: #333;
}

.back-btn svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* 歌单信息 */
.hero {
  margin-top: 12px;
  display: flex;
  gap: 24px;
}

.cover {
  position: relative;
  width: 180px;
  height: 180px;
  border-radius: 10px;
  flex-shrink: 0;
  overflow: hidden;
  background: #f0f0f0;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.play-count {
  position: absolute;
  top: 10px;
  right: 10px;
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  color: #fff;
  background: rgba(0, 0, 0, 0.35);
}

.play-count svg {
  width: 10px;
  height: 10px;
  fill: currentColor;
}

.info {
  flex: 1;
  min-width: 0;
  padding-top: 4px;
}

.title {
  font-size: 22px;
  font-weight: 600;
  color: #222;
}

.desc {
  margin-top: 10px;
  max-width: 760px;
  font-size: 13px;
  line-height: 1.6;
  color: #888;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.meta {
  margin-top: 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: #888;
}

.avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.creator {
  color: #555;
}

.actions {
  margin-top: 18px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.play-all {
  height: 36px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 6px;
  border-radius: 18px;
  background: #e13c39;
  color: #fff;
  font-size: 14px;
  transition: background 0.2s;
}

.play-all:hover {
  background: #c9302d;
}

.play-all svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

.collect {
  height: 36px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  gap: 6px;
  border-radius: 18px;
  background: #f2f2f2;
  color: #555;
  font-size: 13px;
  transition: background 0.2s;
}

.collect:hover {
  background: #e8e8e8;
}

.collect svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.more {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #f2f2f2;
  color: #666;
  font-size: 16px;
  letter-spacing: 1px;
  transition: background 0.2s;
}

.more:hover {
  background: #e8e8e8;
}

/* 选项卡 + 搜索 */
.tabs-bar {
  margin-top: 26px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #eee;
}

.tab {
  position: relative;
  margin-right: 28px;
  padding-bottom: 10px;
  font-size: 15px;
  color: #666;
  cursor: pointer;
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

.tab-count {
  font-size: 12px;
  font-weight: 400;
  color: #aaa;
}

.search {
  margin-left: auto;
  width: 180px;
  height: 32px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  border-radius: 16px;
  background: #f5f5f5;
  margin-bottom: 6px;
}

.search svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  fill: none;
  stroke: #999;
  stroke-width: 2;
  stroke-linecap: round;
}

.search input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 13px;
  color: #333;
}

.search input::placeholder {
  color: #bbb;
}

/* 歌曲列表 */
.table {
  margin-top: 6px;
}

.row {
  display: grid;
  grid-template-columns: 50px minmax(0, 1fr) 200px 80px 70px;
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

.col-like,
.col-duration {
  text-align: center;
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
  display: flex;
  align-items: center;
  gap: 6px;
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

.vip.small {
  font-size: 9px;
  line-height: 12px;
  opacity: 0.8;
}

.col-album {
  font-size: 13px;
  color: #666;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.like-btn {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #999;
  transition: color 0.2s, background 0.2s;
}

.like-btn:hover {
  background: #f2f2f2;
  color: #e13c39;
}

.like-btn.liked {
  color: #e13c39;
}

.like-btn.liked svg {
  fill: currentColor;
}

.like-btn svg {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.col-duration {
  font-size: 13px;
  color: #999;
}

.empty {
  padding: 60px 0;
  text-align: center;
  font-size: 14px;
  color: #999;
}
</style>
