# wyyMusic

一个基于 Vue 3 + Vite 的网易云风格音乐播放器（实训项目）。前端通过本地 `NeteaseCloudMusicApi` 服务获取真实数据，已实现：轮播图、推荐歌单（分类/分页）、歌单详情、最新音乐（地区切换）、最新 MV、热门搜索/搜索历史/搜索结果（右侧半屏面板）、uid 登录与「我的歌单」、顶部后退/前进、导航栏换肤、底部真实音频播放器。

在线代码仓库：https://github.com/mjy070101/wyyMusic

## 一、项目的启动方式

> 注意：前端命令必须在 `wyyMusic` 目录下执行（不是 `d:\实训网易云` 根目录）。

项目需要**先启动本地接口服务**，再启动前端。

### 1. 启动本地接口服务（端口 3000）

压缩包已解压到 `d:\实训网易云\NeteaseCloudMusicApi-master`（自带 `node_modules`，无需再次安装）。新开一个终端运行并保持窗口不关闭：

```powershell
cd d:\实训网易云\NeteaseCloudMusicApi-master
node app.js    # 启动后监听 http://localhost:3000
```

### 2. 启动前端项目

```powershell
cd d:\实训网易云\wyyMusic
npm install    # 安装依赖（首次或依赖缺失时执行）
npm run dev    # 启动项目，默认地址 http://localhost:5173/
```

浏览器打开终端输出的地址（默认 http://localhost:5173/），按 `Ctrl + C` 停止。

## 二、项目的打包方式

在 `wyyMusic` 目录下执行：

```bash
npm run build    # 打包项目，输出到 dist 目录
npm run preview  # 本地预览打包结果
```

## 三、代码托管到 GitHub

项目已推送到 **https://github.com/mjy070101/wyyMusic**，默认分支 `main`。

### 1. 仓库里有什么

只提交了前端源码（`wyyMusic` 目录），以下内容被 `.gitignore` 排除，不会上传：

- `node_modules`（依赖，体积大，用 `npm install` 自己装）
- `dist`（打包产物，可用 `npm run build` 重新生成）
- `.vscode` 除 `extensions.json` 之外的本地编辑器配置
- 各类日志文件

本地接口服务 `NeteaseCloudMusicApi-master` 没有放进这个仓库。

### 2. 别人拿到代码后怎么跑

```bash
git clone https://github.com/mjy070101/wyyMusic.git
cd wyyMusic
npm install
# 另外准备并启动本地 NeteaseCloudMusicApi 服务（端口 3000）
npm run dev
```

### 3. 修改代码后如何同步到 GitHub

在 `wyyMusic` 目录下依次执行：

```bash
git status                 # 查看改了哪些文件
git add -A                 # 暂存所有改动
git commit -m "说明本次改了什么"   # 提交到本地
git push                   # 推送到 GitHub
```

首次推送需要身份验证，GitHub 现在不接受账号密码，需要用 **Personal Access Token** 当作密码（Token 生成方式：GitHub 头像 → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token，勾选 `repo` 权限）。Windows 上首次输入后会被「凭据管理器」记住，之后不用重复输入。

### 4. 关于 GitHub Pages / Vercel

当前**没有**把页面发布成在线可访问的网站，原因如下：

- 本项目的数据全部来自本地后端 `http://localhost:3000`，`vite.config.js` 里的 `/api` 代理只在 `npm run dev` 时生效。
- GitHub Pages 只能托管静态文件，无法运行 Node 后端，所以即使发布了页面，打开后轮播图、歌单、搜索等**全部没有数据**。
- 若确实需要在线可访问，需要额外把后端部署到公网（如 Render / Railway / 自有服务器），再把代理目标改成公网地址，属于额外改造。

## 四、功能说明

| 功能 | 位置 | 说明 |
| --- | --- | --- |
| 整体布局 | `App.vue` | 顶部导航栏 +（左侧菜单 + 右侧内容区）+ 底部播放栏，高度占满 `100vh`，只有右侧内容区滚动 |
| 顶部导航栏 | `components/Header.vue` | 三个彩色圆点（仿 macOS 红绿灯，**纯装饰、不能关闭窗口**）、后退/前进按钮（不可用时置灰）、搜索框、换肤按钮 |
| 后退 / 前进 | `App.vue` + `components/Header.vue` | `App.vue` 用 `historyStack` / `historyIndex` 保存页面状态快照（菜单页、歌单详情、搜索面板及关键词）；切换菜单、打开歌单、搜索都会记录历史；点击后退/前进还原对应页面，后退后再做新操作会丢弃前进记录 |
| 换肤 | `components/Header.vue` | 点击调色盘图标展开 6 种颜色，选中后只改变导航栏背景色；颜色只存在组件状态中，刷新后恢复红色 |
| 左侧菜单 | `components/Menu.vue` | 用户信息区 +「发现音乐 / 推荐歌单 / 最新音乐 / 最新MV」四项，点击切换右侧内容；登录后显示真实头像、昵称以及「我的歌单」列表，点击歌单可进入详情 |
| 登录弹窗 | `components/LoginDialog.vue` | 点击用户信息区弹出；输入网易云 uid 后调用 `POST /user/detail` 校验并获取昵称、头像，uid 存入 `localStorage`（key：`wyy_uid`）；下次打开页面自动登录，uid 错误时提示失败 |
| 搜索（半屏面板） | `components/Header.vue` + `views/SearchPage.vue` + `App.vue` | 点击搜索框在**右侧弹出半屏面板**（宽 `50vw`，最小 420px、最大 760px；顶部到导航栏下方、底部到播放栏上方），左侧保留原页面；面板内显示「热门搜索」（`/search/hot/detail`）和「搜索历史」（`localStorage`，key：`wyy_search_history`，最新在前，最多 12 条，重复搜索会重复出现）；输入关键词回车、点搜索按钮或点标签后显示歌曲搜索结果（序号、封面、VIP 标记、歌名、歌手、专辑、时长）；点击面板外遮罩关闭面板；搜索结果点击歌曲行即可播放 |
| 发现音乐（首页） | `App.vue` | 真实轮播图（`/homepage/block/page`，可左右切换、点击圆点切换）+ 推荐歌单网格（`/personalized`，点击卡片进入详情） |
| 推荐歌单页 | `views/PlaylistSquare.vue` | 调用 `/top/playlist`，支持「全部 / 华语 / 流行 / 摇滚 / 民谣 / 电子 / 说唱 / 轻音乐 / 古典 / 爵士 / 影视原声」11 个分类切换和分页（每页 15 条，上一页/下一页）；点击卡片进入详情 |
| 歌单详情页 | `views/PlaylistDetail.vue` | 展示封面、标题、简介、创建者、标签、创建时间、播放量、收藏数；「歌曲 / 评论 / 收藏者」选项卡；搜索框可按歌名、歌手、专辑过滤；歌曲行可点爱心收藏，点击歌曲行或「播放全部」开始播放；左上角「返回推荐歌单」 |
| 最新音乐页 | `views/NewMusic.vue` | 调用 `/top/song` 展示新歌速递（前 30 首），支持「全部 / 华语 / 欧美 / 日本 / 韩国」地区切换，点击歌曲行播放 |
| 最新 MV 页 | `views/NewMV.vue` | 4 列 MV 卡片（封面图、播放量、标题、歌手） |
| 底部播放栏 | `components/Footer.vue` | 真实播放器：当前歌曲封面/歌名/歌手、上一首/播放暂停/下一首、可拖动进度条与时间、音量滑块；配合 `App.vue` 中的 `Audio` 对象与 `/song/url` 接口播放，播完自动下一首，列表播完回到第一首 |

## 五、项目的目录结构

工作区 `d:\实训网易云` 下有两个目录：

```text
d:\实训网易云
├─ NeteaseCloudMusicApi-master   // 本地接口服务（解压自 NeteaseCloudMusicApi.zip，端口 3000）
└─ wyyMusic                      // 前端项目（主要代码在这里）
   ├─ src
   │  ├─ api
   │  │  └─ music.js             // 所有接口封装：请求、图片地址处理、播放量/时长/日期格式化
   │  ├─ assets
   │  │  ├─ dyh.png              // 轮播图左右箭头图片
   │  │  └─ hld.png              // 原红绿灯图片（已改用 CSS 圆点，未使用）
   │  ├─ components
   │  │  ├─ Header.vue           // 顶部导航栏（红绿灯、后退/前进、搜索框、换肤）
   │  │  ├─ Menu.vue             // 左侧菜单（用户信息、我的歌单、登录入口）
   │  │  ├─ LoginDialog.vue      // 登录弹窗（uid 校验）
   │  │  └─ Footer.vue           // 底部播放器（歌曲信息、控制按钮、进度条、音量）
   │  ├─ router
   │  │  └─ index.js             // 路由配置（当前页面切换用状态实现，未使用路由）
   │  ├─ stores
   │  │  └─ counter.js           // Pinia 示例文件（未使用）
   │  ├─ views
   │  │  ├─ PlaylistDetail.vue   // 歌单详情页
   │  │  ├─ PlaylistSquare.vue   // 推荐歌单页（分类 + 分页）
   │  │  ├─ NewMusic.vue         // 最新音乐页（地区切换）
   │  │  ├─ NewMV.vue            // 最新 MV 页
   │  │  └─ SearchPage.vue       // 搜索面板内容（热门搜索 / 搜索历史 / 搜索结果）
   │  ├─ App.vue                 // 根组件：布局、页面状态、搜索面板、历史记录、播放器状态、全局样式
   │  └─ main.js                 // 入口文件：创建应用，注册 Pinia、Router、ElementPlus
   ├─ index.html                 // HTML 入口
   ├─ public                     // 静态资源目录
   ├─ dist                       // 打包产物（已被 .gitignore 忽略）
   ├─ .gitignore                 // Git 忽略规则
   ├─ vite.config.js             // Vite 配置（别名 @、/api 代理到 localhost:3000）
   ├─ jsconfig.json
   ├─ package.json               // 项目依赖与脚本
   ├─ package-lock.json
   └─ README.md                  // 项目说明文档
```

## 六、布局与数据流

### 布局

`App.vue` 结构：`Header`（顶部，60px） + `.app-body`（左侧 `Menu` 200px + 右侧 `<main>` 内容区） + `Footer`（底部，84px）。搜索面板通过 `position: fixed` 覆盖在右侧（`top: 60px; bottom: 84px; right: 0`），不替换 `<main>` 中的内容。

### App.vue 中的状态

| 状态 | 作用 |
| --- | --- |
| `activeMenu` | 当前选中的左侧菜单，默认「发现音乐」，通过 `v-model` 与 `Menu` 双向绑定 |
| `currentPlaylist` | 当前打开的歌单概要；为 `null` 时按 `activeMenu` 显示发现音乐 / 推荐歌单 / 最新音乐 / 最新MV，不为 `null` 时显示 `PlaylistDetail` |
| `searchInput` | 顶部搜索框内容，通过 `v-model` 与 `Header` 绑定 |
| `searchActive` | 是否显示右侧半屏搜索面板 |
| `searchKeyword` | 已提交的搜索关键词；为空时搜索面板显示热门搜索与搜索历史 |
| `historyStack` / `historyIndex` | 页面历史快照数组与当前下标；`canGoBack` / `canGoForward` 由二者计算得出并传给 `Header` 控制按钮是否可点 |
| `banners` / `playlists` / `loading` / `error` | 首页轮播图、推荐歌单及加载状态，在 `onMounted` 中请求 |
| `currentSong` / `isPlaying` / `currentTime` / `duration` / `volume` / `queue` / `queueIndex` | 播放器状态，`audio = new Audio()` 对象不在模板中，通过事件驱动 |

### 交互流程

1. **切换菜单**：`Menu` 触发 `update:modelValue` → `handleMenuChange(name)`：设置 `activeMenu`、清空 `currentPlaylist` 和搜索状态 → `pushHistory()`。
2. **打开歌单**：点击首页卡片、推荐歌单页卡片或侧边栏「我的歌单」→ `openPlaylist(item)`：退出搜索状态、设置 `currentPlaylist` → `pushHistory()`。`PlaylistDetail` 再根据 `playlist.id` 请求详情。
3. **返回歌单列表**：`PlaylistDetail` 触发 `back` → `closeDetail()`：`currentPlaylist = null` → `pushHistory()`。
4. **搜索**：
   - 聚焦搜索框触发 `Header` 的 `focus` → `openSearch()`：打开半屏面板并清空关键词（展示热门搜索/历史）；从其他页面进入时记录历史。
   - 回车或点搜索按钮触发 `Header` 的 `search` → `handleSearch()`：取 `searchInput` 去除空格，设置 `searchKeyword` → `pushHistory()`。
   - 点击热门/历史标签触发 `SearchPage` 的 `search(word)` → `handleSearchWord(word)`：把关键词写回搜索框并设置 `searchKeyword` → `pushHistory()`。
   - 点击面板外遮罩 → `closeSearch()`：关闭面板清空关键词 → `pushHistory()`。
   - 搜索历史由 `SearchPage` 维护：关键词变化时 `addHistory()` 写入 `localStorage`（不去重，最多保留 12 条）。
5. **后退 / 前进**：`Header` 触发 `back` / `forward` → `goBack()` / `goForward()`：移动 `historyIndex`，用 `applySnapshot()` 把对应快照恢复到 `activeMenu`、`currentPlaylist`、`searchActive`、`searchKeyword`、`searchInput`。
6. **登录**：
   - 打开页面时 `Menu` 读取 `localStorage` 中的 `wyy_uid`，若存在则 `loadUser(uid)` 并行请求用户详情与用户歌单。
   - 弹窗登录成功后触发 `login` → `Menu.handleLogin()` 显示用户信息并请求 `/user/playlist` 渲染「我的歌单」。
7. **播放**：
   - 歌单详情、最新音乐、搜索结果中的歌曲列表在行点击或「播放全部」时 `emit('play', song, list)`。
   - `App.vue` 的 `playSong(song, list)` 先请求 `/song/url?id=`：没有地址就不切歌并弹出会员提示；有地址则更新 `queue` / `currentSong`，设置 `audio.src` 后 `audio.play()`。
   - `Footer` 接收 props（`song`、`isPlaying`、`currentTime`、`duration`、`volume`），通过 `toggle-play / prev / next / seek / update-volume` 事件控制播放器；`audio` 的 `timeupdate` / `loadedmetadata` / `ended` 事件同步进度与自动切歌。

## 七、接口与代理说明

- 开发环境在 `vite.config.js` 中配置代理：浏览器请求 `/api/xxx` 会被转发到 `http://localhost:3000/xxx`（自动去掉 `/api` 前缀）。
- 所有接口调用都集中在 `src/api/music.js`：

| 函数 | 实际接口（本地服务） | 用途 |
| --- | --- | --- |
| `fetchBanners()` | `GET /homepage/block/page` | 首页轮播图（取 `HOMEPAGE_BANNER` 块的 `extInfo.banners`） |
| `fetchRecommendPlaylists(limit)` | `GET /personalized?limit=` | 推荐歌单（发现音乐内） |
| `fetchTopPlaylists({limit, offset, cat})` | `GET /top/playlist` | 歌单列表（分类 / 分页，`offset=(页码-1)×limit`） |
| `fetchPlaylistDetail(id)` | `GET /playlist/detail?id=` + `GET /playlist/track/all?id=&limit=100&offset=0` | 歌单详情与全部歌曲列表（全部歌曲接口失败时回退用详情里的 `tracks`） |
| `fetchTopSongs(type, limit)` | `GET /top/song?type=` | 新歌速递（type：0 全部、7 华语、96 欧美、8 日本、16 韩国） |
| `fetchNewSongs(limit)` | `GET /personalized/newsong?limit=` | 推荐新歌（发现音乐内，接口封装保留暂未使用） |
| `fetchNewMV(limit)` | `GET /personalized/mv?limit=` | 最新 MV |
| `fetchHotSearch()` | `GET /search/hot/detail` | 热门搜索词 |
| `fetchSearchSongs(keyword, limit)` | `GET /cloudsearch?keywords=&limit=` | 搜索歌曲 |
| `fetchUserDetail(uid)` | `POST /user/detail`（表单提交 `uid`） | 用户详情（校验 uid，获取昵称、头像） |
| `fetchUserPlaylists(uid)` | `GET /user/playlist?uid=` | 用户歌单（侧边栏「我的歌单」） |
| `fetchSongUrl(id)` | `GET /song/url?id=` | 获取歌曲播放地址 |

- 图片直接使用网易云 CDN 地址（`https://p*.music.126.net/...`），并按尺寸拼接 `?param=宽x高`。
- 注意：`/api` 代理只在 `npm run dev` 时生效；如果直接部署 `dist` 静态文件，需要自行在服务器（Nginx 等）配置同样的反向代理指向 `http://localhost:3000`，否则接口会请求失败。

## 八、其他说明与常见问题

- **ElementPlus**：已安装并在 `main.js` 中全局引入，目前只在 `App.vue` 中使用了 `ElMessage` 做提示，其余界面均为手写 CSS。
- **登录**：是「uid 登录」，只调用 `/user/detail` 获取公开信息并保存在本地，不是账号密码/Cookie 登录；uid 可通过登录弹窗内的步骤从网易云官网获取。
- **VIP 歌曲**：VIP/需付费购买的歌曲 `/song/url` 返回空地址，此时不会切换当前歌曲，并提示「该歌曲为 VIP 歌曲，需要开通会员后播放」；其他无地址的歌曲提示「该歌曲暂无播放权限，可能需要开通会员后播放」。免费歌曲可正常播放。
- **页面所有数据加载失败**：先检查 `http://localhost:3000` 的本地接口服务是否还在运行（`node app.js` 的终端是否被关闭）。
- **端口被占用 / 提示已有 Vite 进程**：说明已经有一个 `npm run dev` 在运行，直接使用已有地址（默认 5173），或关闭旧终端后重新启动。
- **必须在 `wyyMusic` 目录启动前端**：在根目录 `d:\实训网易云` 执行 `npm run dev` 会报 `Missing script: "dev"`。
- **全局基础样式**（清除默认边距、`button`/`img` 重置等）写在 `App.vue` 文件末尾的非 `scoped` `<style>` 中；各组件私有样式写在各自的 `<style scoped>` 中。
- **路由与 Pinia**：`router/index.js` 与 `stores/counter.js` 是脚手架自带的示例文件，当前页面切换完全由 `App.vue` 状态控制，未使用路由和 Pinia。
- **`git` 命令找不到**：安装 Git 后，已经打开的终端需要关掉重开才会识别新命令；仍不行就检查 `C:\Program Files\Git\cmd` 是否在系统 PATH 中。
- **如何把改动同步到 GitHub**：见「三、代码托管到 GitHub」第 3 小节。
- **换肤与搜索历史分别存在哪**：换肤颜色只在内存中（刷新丢失）；登录 uid 存 `wyy_uid`、搜索历史存 `wyy_search_history`，都在浏览器 `localStorage` 中，清空浏览器数据会一起清除。
