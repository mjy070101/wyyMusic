<script setup>
import { ref, onMounted } from 'vue'
import LoginDialog from './LoginDialog.vue'
import { fetchUserDetail, fetchUserPlaylists } from '../api/music'

defineProps({
  modelValue: {
    type: String,
    default: '发现音乐',
  },
})
const emit = defineEmits(['update:modelValue', 'select-playlist'])

// 当前登录用户信息
const user = ref(null)
// 当前登录用户的歌单
const userPlaylists = ref([])
// 是否显示登录弹窗
const isLoginVisible = ref(false)

// 左侧菜单数据，type 用于区分图标样式
const menus = [
  { name: '发现音乐', type: 'discover' },
  { name: '推荐歌单', type: 'playlist' },
  { name: '最新音乐', type: 'music' },
  { name: '最新MV', type: 'mv' },
]

// 根据 uid 加载用户详情与用户歌单
async function loadUser(uid) {
  try {
    const [detail, playlists] = await Promise.all([fetchUserDetail(uid), fetchUserPlaylists(uid)])
    user.value = detail
    userPlaylists.value = playlists
  } catch (e) {
    // uid 失效或接口异常时保持未登录状态
    user.value = null
    userPlaylists.value = []
  }
}

// 页面加载时，如果本地保存过 uid 则自动登录
onMounted(() => {
  const uid = localStorage.getItem('wyy_uid')
  if (uid) loadUser(uid)
})

// 登录成功回调：显示用户信息并加载其歌单
function handleLogin({ uid, user: profile }) {
  user.value = profile
  userPlaylists.value = []
  fetchUserPlaylists(uid)
    .then((list) => {
      userPlaylists.value = list
    })
    .catch(() => {
      userPlaylists.value = []
    })
}

// 点击我的歌单，打开歌单详情
function selectPlaylist(item) {
  emit('select-playlist', item)
}
</script>

<template>
  <aside class="menu">
    <!-- 用户信息：未登录时点击打开登录弹窗 -->
    <div class="user" @click="isLoginVisible = true">
      <img v-if="user" class="avatar-img" :src="user.avatar" alt="" />
      <svg v-else class="user-icon" viewBox="0 0 24 24">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
      </svg>
      <span class="nickname">{{ user ? user.nickname : '未登录' }}</span>
    </div>

    <!-- 导航菜单 -->
    <nav class="menu-list">
      <div
        v-for="item in menus"
        :key="item.name"
        class="menu-item"
        :class="{ active: modelValue === item.name }"
        @click="emit('update:modelValue', item.name)"
      >
        <!-- 图标 -->
        <svg class="menu-icon" viewBox="0 0 24 24">
          <template v-if="item.type === 'discover'">
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="2.5" />
            <path d="M12 3v4M12 17v4" />
          </template>
          <template v-else-if="item.type === 'playlist'">
            <path d="M4 6h4M4 12h4M4 18h4" />
            <path d="M14 18V6l6-2v12" />
            <circle cx="11.5" cy="18" r="2.5" />
            <circle cx="17.5" cy="16" r="2.5" />
          </template>
          <template v-else-if="item.type === 'music'">
            <path d="M9 18V5l10-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="16" cy="16" r="3" />
          </template>
          <template v-else>
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="M10 9l5 3-5 3V9z" />
          </template>
        </svg>
        <span>{{ item.name }}</span>
      </div>
    </nav>

    <!-- 登录用户的歌单 -->
    <div v-if="userPlaylists.length" class="my-playlists">
      <p class="my-title">我的歌单（{{ userPlaylists.length }}）</p>
      <div
        v-for="item in userPlaylists"
        :key="item.id"
        class="my-item"
        :title="item.name"
        @click="selectPlaylist(item)"
      >
        <img class="my-cover" :src="item.cover" alt="" loading="lazy" />
        <span class="my-name">{{ item.name }}</span>
      </div>
    </div>

    <!-- 登录弹窗 -->
    <LoginDialog v-model:visible="isLoginVisible" @login="handleLogin" />
  </aside>
</template>

<style scoped>
.menu {
  width: 200px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: #fafafa;
  border-right: 1px solid #eee;
  overflow-y: auto;
  user-select: none;
}

.user {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 20px 16px;
  cursor: pointer;
}

.user:hover .nickname {
  color: #e13c39;
}

.user-icon {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  fill: #333;
  stroke: none;
}

.avatar-img {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.nickname {
  min-width: 0;
  font-size: 16px;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.2s;
}

.menu-list {
  padding: 8px 0;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 46px;
  padding: 0 20px;
  font-size: 15px;
  color: #333;
  cursor: pointer;
  border-left: 3px solid transparent;
  transition: background 0.2s, color 0.2s;
}

.menu-item:hover {
  background: #f0f0f0;
}

.menu-item.active {
  color: #e13c39;
  background: #f2f2f2;
  border-left-color: #e13c39;
  font-weight: 600;
}

.menu-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* 我的歌单 */
.my-playlists {
  padding: 8px 0 16px;
  border-top: 1px solid #eee;
}

.my-title {
  padding: 12px 20px 8px;
  font-size: 12px;
  color: #999;
}

.my-item {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 0 16px 0 20px;
  cursor: pointer;
  transition: background 0.2s;
}

.my-item:hover {
  background: #f0f0f0;
}

.my-cover {
  width: 26px;
  height: 26px;
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
  background: #eee;
}

.my-name {
  min-width: 0;
  font-size: 13px;
  color: #555;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.my-item:hover .my-name {
  color: #e13c39;
}
</style>
