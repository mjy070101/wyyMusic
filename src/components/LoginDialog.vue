<script setup>
import { ref, watch } from 'vue'
import { fetchUserDetail } from '../api/music'

const props = defineProps({
  visible: Boolean,
})
const emit = defineEmits(['update:visible', 'login'])

// 输入的网易云 uid
const uid = ref('')
// 校验提示
const error = ref('')
// 是否正在登录
const loading = ref(false)

// 每次打开弹窗时重置提示，并回填已保存的 uid
watch(
  () => props.visible,
  (val) => {
    if (val) {
      error.value = ''
      uid.value = localStorage.getItem('wyy_uid') || ''
    }
  }
)

// 关闭弹窗
function close() {
  emit('update:visible', false)
}

// 点击登录按钮：调用用户详情接口校验 uid
async function handleLogin() {
  const value = uid.value.trim()
  if (!value) {
    error.value = '请输入您的网易云uid'
    return
  }
  loading.value = true
  error.value = ''
  try {
    const user = await fetchUserDetail(value)
    localStorage.setItem('wyy_uid', value)
    emit('login', { uid: value, user })
    close()
  } catch (e) {
    error.value = '获取用户信息失败，请检查 uid 是否正确'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div v-if="visible" class="mask" @click.self="close">
    <div class="dialog">
      <!-- 标题栏 -->
      <div class="dialog-header">
        <span class="dialog-title">登录</span>
        <button class="close-btn" title="关闭" @click="close">
          <svg viewBox="0 0 24 24">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <!-- 输入框 -->
      <input v-model="uid" class="uid-input" type="text" placeholder="请输入您的网易云uid" @keyup.enter="handleLogin" />
      <p v-if="error" class="error-text">{{ error }}</p>

      <!-- 获取 uid 的步骤说明 -->
      <div class="tips">
        <p>
          1、请
          <a href="http://music.163.com" target="_blank" rel="noopener">点我(http://music.163.com)</a>
          打开网易云音乐官网
        </p>
        <p>2、点击页面右上角的“登录”</p>
        <p>3、点击您的头像，进入我的主页</p>
        <p>4、复制浏览器地址栏 /user/home?id= 后面的数字（即uid）</p>
        <p>5、将数字填入上方输入框，点击登录</p>
      </div>

      <!-- 登录按钮 -->
      <button class="login-btn" :disabled="loading" @click="handleLogin">
        {{ loading ? '登录中...' : '登录' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.mask {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.45);
}

.dialog {
  width: 428px;
  min-height: 440px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.dialog-title {
  font-size: 18px;
  color: #333;
}

.close-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #999;
  transition: background 0.2s, color 0.2s;
}

.close-btn:hover {
  background: #f2f2f2;
  color: #333;
}

.close-btn svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
}

.uid-input {
  margin-top: 28px;
  height: 38px;
  padding: 0 12px;
  border: none;
  border-radius: 4px;
  outline: none;
  background: #f5f5f5;
  color: #333;
  font-size: 14px;
}

.uid-input::placeholder {
  color: #bbb;
}

.error-text {
  margin-top: 6px;
  font-size: 12px;
  color: #e13c39;
}

.tips {
  margin-top: 16px;
  font-size: 14px;
  line-height: 1.7;
  color: #333;
}

.tips a {
  color: #e13c39;
  text-decoration: underline;
}

.login-btn {
  margin-top: auto;
  height: 40px;
  border-radius: 4px;
  background: #e13c39;
  color: #fff;
  font-size: 15px;
  transition: background 0.2s;
}

.login-btn:hover {
  background: #c9302d;
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
</style>
