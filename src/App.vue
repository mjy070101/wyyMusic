<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import Header from './components/Header.vue'
import Menu from './components/Menu.vue'
import Footer from './components/Footer.vue'
import PlaylistDetail from './views/PlaylistDetail.vue'
import PlaylistSquare from './views/PlaylistSquare.vue'
import NewMusic from './views/NewMusic.vue'
import NewMV from './views/NewMV.vue'
import SearchPage from './views/SearchPage.vue'
import { fetchBanners, fetchRecommendPlaylists, fetchSongUrl } from './api/music'

// 轮播图数据（来自网易云接口）
const banners = ref([])

// 当前轮播下标
const currentBanner = ref(0)

// 切换轮播
function changeBanner(step) {
  const total = banners.value.length
  if (!total) return
  currentBanner.value = (currentBanner.value + step + total) % total
}

// 推荐歌单数据（来自网易云接口）
const playlists = ref([])

// 首页数据加载状态
const loading = ref(true)
const error = ref('')

// 页面加载时请求轮播图与推荐歌单
onMounted(async () => {
  try {
    const [bannerList, playlistList] = await Promise.all([fetchBanners(), fetchRecommendPlaylists(10)])
    banners.value = bannerList.slice(0, 6)
    playlists.value = playlistList
  } catch (e) {
    error.value = '数据加载失败，请检查网络后刷新重试'
  } finally {
    loading.value = false
  }
})

// 当前打开的歌单，为 null 时显示首页内容
const currentPlaylist = ref(null)

// 点击推荐歌单卡片，进入歌单详情（同时退出搜索页）
function openPlaylist(item) {
  searchActive.value = false
  searchKeyword.value = ''
  currentPlaylist.value = item
  pushHistory()
}

// 当前选中的左侧菜单
const activeMenu = ref('发现音乐')

// 切换左侧菜单时，关闭歌单详情与搜索页，显示对应页面
function handleMenuChange(name) {
  activeMenu.value = name
  currentPlaylist.value = null
  searchActive.value = false
  searchKeyword.value = ''
  searchInput.value = ''
  pushHistory()
}

// ===== 搜索相关状态 =====
// 搜索框内容
const searchInput = ref('')
// 是否处于搜索页
const searchActive = ref(false)
// 已提交搜索的关键词，为空时搜索页展示热门搜索与搜索历史
const searchKeyword = ref('')

// 聚焦搜索框时打开搜索页（此时清空关键词，展示热门搜索与历史）
function openSearch() {
  const wasSearchActive = searchActive.value
  searchActive.value = true
  searchKeyword.value = ''
  // 从其他页面进入搜索页时记录历史（已处于搜索页时切回热门搜索不重复记录）
  if (!wasSearchActive) pushHistory()
}

// 提交搜索（回车或点击搜索按钮）
function handleSearch() {
  const word = searchInput.value.trim()
  if (!word) return
  searchActive.value = true
  searchKeyword.value = word
  pushHistory()
}

// 点击热门搜索或搜索历史标签
function handleSearchWord(word) {
  searchInput.value = word
  searchActive.value = true
  searchKeyword.value = word
  pushHistory()
}

// ===== 后退 / 前进历史记录 =====
// 每条记录是一份页面状态快照，用于顶部导航栏的后退/前进按钮
const historyStack = ref([
  { activeMenu: activeMenu.value, playlist: null, searchActive: false, searchKeyword: '' },
])
const historyIndex = ref(0)
// 是否可以后退 / 前进
const canGoBack = computed(() => historyIndex.value > 0)
const canGoForward = computed(() => historyIndex.value < historyStack.value.length - 1)

// 生成当前页面状态快照
function currentSnapshot() {
  return {
    activeMenu: activeMenu.value,
    playlist: currentPlaylist.value,
    searchActive: searchActive.value,
    searchKeyword: searchKeyword.value,
  }
}

// 记录一次页面切换：与当前记录相同则不重复记录，并丢弃前进记录
function pushHistory() {
  const snapshot = currentSnapshot()
  if (JSON.stringify(snapshot) === JSON.stringify(historyStack.value[historyIndex.value])) return
  historyStack.value = historyStack.value.slice(0, historyIndex.value + 1)
  historyStack.value.push(snapshot)
  historyIndex.value = historyStack.value.length - 1
}

// 把状态快照恢复到页面
function applySnapshot(snapshot) {
  activeMenu.value = snapshot.activeMenu
  currentPlaylist.value = snapshot.playlist
  searchActive.value = snapshot.searchActive
  searchKeyword.value = snapshot.searchKeyword
  searchInput.value = snapshot.searchActive ? snapshot.searchKeyword : ''
}

// 后退
function goBack() {
  if (!canGoBack.value) return
  historyIndex.value -= 1
  applySnapshot(historyStack.value[historyIndex.value])
}

// 前进
function goForward() {
  if (!canGoForward.value) return
  historyIndex.value += 1
  applySnapshot(historyStack.value[historyIndex.value])
}

// 歌单详情点击返回按钮：退出详情并记录历史
function closeDetail() {
  currentPlaylist.value = null
  pushHistory()
}

// 点击半屏搜索面板外的遮罩，关闭搜索面板
function closeSearch() {
  if (!searchActive.value) return
  searchActive.value = false
  searchKeyword.value = ''
  pushHistory()
}

// ===== 播放器相关 =====
// 全局 audio 对象
const audio = new Audio()
// 当前播放歌曲
const currentSong = ref(null)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const volume = ref(60)
// 播放队列
const queue = ref([])
const queueIndex = ref(-1)

audio.addEventListener('timeupdate', () => {
  currentTime.value = audio.currentTime
})
audio.addEventListener('loadedmetadata', () => {
  duration.value = audio.duration || 0
})
audio.addEventListener('ended', () => {
  if (queue.value.length > 1) {
    playNext()
  } else {
    isPlaying.value = false
    currentTime.value = 0
  }
})

// 播放指定歌曲（list 为所在列表，用于上一首/下一首）
async function playSong(song, list) {
  if (!song) return
  const playList = Array.isArray(list) && list.length ? list : [song]
  let url = ''
  try {
    url = await fetchSongUrl(song.id)
  } catch (e) {
    ElMessage.error('获取播放地址失败，请稍后重试')
    return
  }
  // 没有播放地址：VIP / 付费歌曲，提示用户需要开通会员
  if (!url) {
    if (song.vip || song.fee === 1 || song.fee === 4) {
      ElMessage.warning('该歌曲为 VIP 歌曲，需要开通会员后播放')
    } else {
      ElMessage.warning('该歌曲暂无播放权限，可能需要开通会员后播放')
    }
    return
  }
  queue.value = playList
  queueIndex.value = Math.max(0, playList.findIndex((item) => item.id === song.id))
  currentSong.value = song
  currentTime.value = 0
  duration.value = 0
  isPlaying.value = false
  try {
    audio.src = url
    audio.volume = volume.value / 100
    await audio.play()
    isPlaying.value = true
  } catch (e) {
    isPlaying.value = false
    ElMessage.error('播放失败，请稍后重试')
  }
}

// 播放 / 暂停
async function togglePlay() {
  if (!currentSong.value) return
  if (isPlaying.value) {
    audio.pause()
    isPlaying.value = false
    return
  }
  if (!audio.src) {
    await playSong(currentSong.value)
    return
  }
  try {
    await audio.play()
    isPlaying.value = true
  } catch (e) {
    isPlaying.value = false
  }
}

// 上一首
function playPrev() {
  if (!queue.value.length) return
  queueIndex.value = (queueIndex.value - 1 + queue.value.length) % queue.value.length
  playSong(queue.value[queueIndex.value], queue.value)
}

// 下一首
function playNext() {
  if (!queue.value.length) return
  queueIndex.value = (queueIndex.value + 1) % queue.value.length
  playSong(queue.value[queueIndex.value], queue.value)
}

// 拖动进度条
function seek(time) {
  audio.currentTime = time
  currentTime.value = time
}

// 调整音量
function setVolume(val) {
  volume.value = val
  audio.volume = val / 100
}
</script>

<template>
  <div class="app">
    <!-- 头部 -->
    <Header
      v-model="searchInput"
      :can-go-back="canGoBack"
      :can-go-forward="canGoForward"
      @focus="openSearch"
      @search="handleSearch"
      @back="goBack"
      @forward="goForward"
    />

    <!-- 中间内容 -->
    <div class="app-body">
      <!-- 左侧导航栏菜单 -->
      <Menu
        :model-value="activeMenu"
        @update:model-value="handleMenuChange"
        @select-playlist="openPlaylist"
      />

      <!-- 右侧内容 -->
      <main class="content">
        <!-- 歌单详情 -->
        <PlaylistDetail
          v-if="currentPlaylist"
          :playlist="currentPlaylist"
          @back="closeDetail"
          @play="playSong"
        />

        <!-- 推荐歌单页面 -->
        <PlaylistSquare v-else-if="activeMenu === '推荐歌单'" @select="openPlaylist" />

        <!-- 最新音乐页面 -->
        <NewMusic v-else-if="activeMenu === '最新音乐'" @play="playSong" />

        <!-- 最新MV页面 -->
        <NewMV v-else-if="activeMenu === '最新MV'" />

        <!-- 发现音乐：轮播图 + 推荐歌单 -->
        <template v-else>
          <p v-if="loading" class="state-text">加载中...</p>
          <p v-else-if="error" class="state-text">{{ error }}</p>

          <template v-else>
            <!-- 轮播图 -->
            <div class="carousel">
              <div class="carousel-track" :style="{ transform: `translateX(-${currentBanner * 100}%)` }">
                <div v-for="item in banners" :key="item.id" class="carousel-slide">
                  <img :src="item.image" :alt="item.tag" />
                  <span class="banner-tag">{{ item.tag }}</span>
                </div>
              </div>

              <button class="carousel-btn prev" title="上一张" @click="changeBanner(-1)">
                <img src="./assets/dyh.png" alt="上一张" />
              </button>
              <button class="carousel-btn next" title="下一张" @click="changeBanner(1)">
                <img src="./assets/dyh.png" alt="下一张" />
              </button>

              <div class="dots">
                <span
                  v-for="(item, index) in banners"
                  :key="item.id"
                  class="dot"
                  :class="{ active: currentBanner === index }"
                  @click="currentBanner = index"
                ></span>
              </div>
            </div>

            <!-- 推荐歌单 -->
            <section class="recommend">
              <h3 class="section-title">推荐歌单</h3>
              <div class="playlist-grid">
                <div v-for="item in playlists" :key="item.id" class="playlist-card" @click="openPlaylist(item)">
                  <div class="playlist-cover">
                    <img :src="item.cover" :alt="item.name" loading="lazy" />
                    <span class="play-count">{{ item.playCount }}</span>
                  </div>
                  <p class="playlist-title">{{ item.name }}</p>
                </div>
              </div>
            </section>
          </template>
        </template>
      </main>
    </div>

    <!-- 搜索半屏面板：显示在右侧，覆盖住一半屏幕宽度 -->
    <div v-if="searchActive" class="search-layer">
      <!-- 点击面板外区域关闭搜索 -->
      <div class="search-mask" @click="closeSearch"></div>
      <div class="search-panel">
        <SearchPage
          :keyword="searchKeyword"
          @search="handleSearchWord"
          @play="playSong"
        />
      </div>
    </div>

    <!-- 底部播放控制栏 -->
    <Footer
      :song="currentSong"
      :is-playing="isPlaying"
      :current-time="currentTime"
      :duration="duration"
      :volume="volume"
      @toggle-play="togglePlay"
      @prev="playPrev"
      @next="playNext"
      @seek="seek"
      @update-volume="setVolume"
    />
  </div>
</template>

<style scoped>
.app {
  height: 100vh;
  min-width: 1000px;
  display: flex;
  flex-direction: column;
  background: #fff;
}

/* 中间内容：左菜单 + 右内容 */
.app-body {
  flex: 1;
  min-height: 0;
  display: flex;
}

.content {
  flex: 1;
  min-width: 0;
  padding: 20px;
  overflow-y: auto;
}

.state-text {
  padding: 80px 0;
  text-align: center;
  font-size: 14px;
  color: #999;
}

/* 搜索半屏面板 */
.search-layer {
  position: fixed;
  top: 60px;
  left: 0;
  right: 0;
  bottom: 84px;
  z-index: 100;
}

.search-mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.08);
}

.search-panel {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 50vw;
  min-width: 420px;
  max-width: 760px;
  background: #fff;
  border-radius: 0 0 10px 10px;
  box-shadow: -6px 8px 24px rgba(0, 0, 0, 0.12);
  overflow-y: auto;
}

/* 轮播图 */
.carousel {
  position: relative;
  height: 220px;
  border-radius: 10px;
  overflow: hidden;
  background: #f0f0f0;
}

.carousel-track {
  height: 100%;
  display: flex;
  transition: transform 0.4s ease;
}

.carousel-slide {
  position: relative;
  flex: 0 0 100%;
  height: 100%;
}

.carousel-slide img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.banner-tag {
  position: absolute;
  left: 16px;
  bottom: 12px;
  padding: 2px 10px;
  border-radius: 10px;
  font-size: 12px;
  color: #fff;
  background: rgba(0, 0, 0, 0.4);
}

.carousel-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.25);
  transition: background 0.2s;
}

.carousel-btn:hover {
  background: rgba(0, 0, 0, 0.45);
}

.carousel-btn.prev {
  left: 14px;
}

.carousel-btn.next {
  right: 14px;
}

.carousel-btn img {
  width: 18px;
  height: 18px;
}

.carousel-btn.prev img {
  transform: rotate(180deg);
}

.dots {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 12px;
  display: flex;
  justify-content: center;
  gap: 8px;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.2s;
}

.dot.active {
  width: 18px;
  border-radius: 4px;
  background: #fff;
}

/* 推荐歌单 */
.recommend {
  margin-top: 28px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.playlist-grid {
  margin-top: 16px;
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
</style>

<style>
/* 全局基础样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body,
#app {
  height: 100%;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  color: #333;
  background: #fff;
  overflow: hidden;
}

button {
  border: none;
  background: none;
  padding: 0;
  font: inherit;
  cursor: pointer;
}

input {
  font: inherit;
}

img {
  display: block;
}

ul,
ol {
  list-style: none;
}
</style>
