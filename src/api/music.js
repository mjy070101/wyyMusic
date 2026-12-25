/**
 * 网易云音乐接口封装
 * 本地开发：通过 vite.config.js 中的 /api 代理请求本机 NeteaseCloudMusicApi（http://localhost:3000）
 * 线上部署：构建时通过环境变量 VITE_API_BASE 指向公网部署的 NeteaseCloudMusicApi 地址
 */

// 接口基地址，未配置环境变量时使用本地代理
const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/$/, '')

// 统一请求方法
async function request(url, options) {
  const res = await fetch(`${API_BASE}${url}`, options)
  if (!res.ok) throw new Error(`接口请求失败：${res.status}`)
  return res.json()
}

// 图片地址转 https，并按需拼接尺寸参数
function imageUrl(url, size) {
  if (!url) return ''
  const base = url.replace(/^http:\/\//, 'https://').split('?')[0]
  return size ? `${base}?param=${size}` : base
}

// 播放量格式化：1.2万 / 3.4亿
function formatCount(count) {
  if (count === undefined || count === null) return ''
  if (count >= 100000000) return `${(count / 100000000).toFixed(1).replace(/\.0$/, '')}亿`
  if (count >= 10000) return `${(count / 10000).toFixed(1).replace(/\.0$/, '')}万`
  return String(count)
}

// 毫秒时长格式化为 mm:ss
function formatDuration(ms) {
  const total = Math.floor((ms || 0) / 1000)
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}

// 时间戳格式化为 YYYY-MM-DD 创建
function formatDate(ts) {
  const d = new Date(ts)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day} 创建`
}

// 首页轮播图
export async function fetchBanners() {
  const data = await request('/homepage/block/page')
  const blocks = data.data?.blocks || []
  const bannerBlock = blocks.find((item) => item.blockCode === 'HOMEPAGE_BANNER')
  const banners = bannerBlock?.extInfo?.banners || []
  return banners
    .map((item) => ({
      id: item.bannerId || item.pic,
      image: imageUrl(item.pic || item.imageUrl),
      tag: item.typeTitle,
      url: item.url,
    }))
    .filter((item) => item.image)
}

// 推荐歌单（发现音乐内）
export async function fetchRecommendPlaylists(limit = 10) {
  const data = await request(`/personalized?limit=${limit}`)
  return (data.result || []).map((item) => ({
    id: item.id,
    name: item.name,
    cover: imageUrl(item.picUrl, '400y400'),
    playCount: formatCount(item.playCount),
  }))
}

// 歌单列表（分类 / 分页）
export async function fetchTopPlaylists({ limit = 15, offset = 0, cat = '全部' } = {}) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) })
  if (cat && cat !== '全部') params.set('cat', cat)
  const data = await request(`/top/playlist?${params.toString()}`)
  return {
    total: data.total || 0,
    more: Boolean(data.more),
    playlists: (data.playlists || []).map((item) => ({
      id: item.id,
      name: item.name,
      cover: imageUrl(item.coverImgUrl, '400y400'),
      playCount: formatCount(item.playCount),
    })),
  }
}

// 歌单详情（含歌曲列表）
export async function fetchPlaylistDetail(id) {
  const [detailData, tracksData] = await Promise.all([
    request(`/playlist/detail?id=${id}`),
    // 获取歌单全部歌曲，失败时回退到详情里的 tracks
    request(`/playlist/track/all?id=${id}&limit=100&offset=0`).catch(() => null),
  ])
  const d = detailData.playlist || detailData.result || {}
  const rawTracks = tracksData?.songs?.length ? tracksData.songs : d.tracks || []
  return {
    id: d.id,
    name: d.name,
    cover: imageUrl(d.coverImgUrl, '400y400'),
    desc: d.description || '',
    creator: d.creator?.nickname || '',
    avatar: imageUrl(d.creator?.avatarUrl, '60y60'),
    tags: (d.tags || []).join(' / '),
    createTime: d.createTime ? formatDate(d.createTime) : '',
    playCount: formatCount(d.playCount),
    trackCount: d.trackCount || 0,
    subscribedCount: formatCount(d.subscribedCount),
    tracks: rawTracks.map((t) => {
      const album = t.al || t.album || {}
      return {
        id: t.id,
        name: t.name,
        artist: (t.ar || t.artists || []).map((a) => a.name).join(' / '),
        album: album.name || '',
        cover: imageUrl(album.picUrl, '100y100'),
        duration: formatDuration(t.dt ?? t.duration),
        vip: t.fee === 1,
        liked: false,
      }
    }),
  }
}

// 新歌速递（type：0 全部、7 华语、96 欧美、8 日本、16 韩国）
export async function fetchTopSongs(type = 0, limit = 30) {
  const data = await request(`/top/song?type=${type}`)
  return (data.data || []).slice(0, limit).map((s) => ({
    id: s.id,
    name: s.name,
    artist: (s.artists || []).map((a) => a.name).join(' / '),
    album: s.album?.name || '',
    cover: imageUrl(s.album?.picUrl, '100y100'),
    duration: formatDuration(s.duration),
    vip: s.fee === 1,
  }))
}

// 推荐新歌（发现音乐内）
export async function fetchNewSongs(limit = 10) {
  const data = await request(`/personalized/newsong?limit=${limit}`)
  return (data.result || []).map((item) => {
    const s = item.song || {}
    return {
      id: s.id ?? item.id,
      name: s.name || item.name,
      artist: (s.artists || []).map((a) => a.name).join(' / '),
      album: s.album?.name || '',
      cover: imageUrl(item.picUrl || s.album?.picUrl, '100y100'),
      duration: formatDuration(s.duration),
      vip: s.fee === 1,
    }
  })
}

// 最新MV
export async function fetchNewMV(limit = 8) {
  const data = await request(`/personalized/mv?limit=${limit}`)
  return (data.result || []).map((item) => ({
    id: item.id,
    name: item.name,
    artist: item.artistName || '',
    cover: imageUrl(item.picUrl, '464y260'),
    playCount: formatCount(item.playCount),
  }))
}

// 热门搜索词
export async function fetchHotSearch() {
  const data = await request('/search/hot/detail')
  return (data.data || []).map((item) => item.searchWord)
}

// 搜索歌曲
export async function fetchSearchSongs(keyword, limit = 30) {
  const data = await request(`/cloudsearch?keywords=${encodeURIComponent(keyword)}&limit=${limit}`)
  const songs = data.result?.songs || []
  return songs.map((s) => ({
    id: s.id,
    name: s.name,
    artist: (s.ar || []).map((a) => a.name).join(' / '),
    album: s.al?.name || '',
    cover: imageUrl(s.al?.picUrl, '100y100'),
    duration: formatDuration(s.dt),
    vip: s.fee === 1,
  }))
}

// 用户详情（POST）
export async function fetchUserDetail(uid) {
  const data = await request('/user/detail', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `uid=${encodeURIComponent(uid)}`,
  })
  if (!data.profile) throw new Error('用户不存在')
  return {
    uid: data.profile.userId,
    nickname: data.profile.nickname,
    avatar: imageUrl(data.profile.avatarUrl, '80y80'),
  }
}

// 用户歌单
export async function fetchUserPlaylists(uid) {
  const data = await request(`/user/playlist?uid=${encodeURIComponent(uid)}`)
  return (data.playlist || []).map((item) => ({
    id: item.id,
    name: item.name,
    cover: imageUrl(item.coverImgUrl, '400y400'),
    playCount: formatCount(item.playCount),
  }))
}

// 获取歌曲播放地址
export async function fetchSongUrl(id) {
  const data = await request(`/song/url?id=${id}`)
  const url = data.data?.[0]?.url || ''
  return url ? url.replace(/^http:\/\//, 'https://') : ''
}
