<template>
  <div class="auth-wrapper">
    <!-- แผงซ้าย -->
    <div class="auth-left">
      <div class="auth-illustration">
        <span class="emoji-big">🏢</span>
        <h1>ระบบจองห้องประชุม</h1>
        <p>จองห้องประชุมที่เหมาะสมได้ในไม่กี่วินาที สะดวก รวดเร็ว และมีประสิทธิภาพ</p>
        <div style="margin-top:2.5rem;display:flex;flex-direction:column;gap:1rem;text-align:left;">
          <div v-for="f in features" :key="f.text"
            style="display:flex;align-items:center;gap:.875rem;background:rgba(255,255,255,.1);padding:.875rem 1.25rem;border-radius:12px;">
            <span style="font-size:1.5rem;">{{ f.icon }}</span>
            <span style="font-size:.9375rem;font-weight:500;">{{ f.text }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- แผงขวา -->
    <div class="auth-right">
      <div class="auth-box">
        <div class="auth-logo">
          <span>🏢</span>
          <div>
            <h2>RoomBook</h2>
            <p>ระบบจองห้องประชุม</p>
          </div>
        </div>

        <h1 class="auth-title">ยินดีต้อนรับ 👋</h1>
        <p class="auth-subtitle">เข้าสู่ระบบเพื่อใช้งานต่อ</p>

        <div v-if="error" class="alert alert-error">⚠️ {{ error }}</div>

        <div class="form-group">
          <label class="form-label">อีเมล</label>
          <input
            v-model="form.email"
            type="email"
            class="form-control"
            placeholder="you@company.com"
            @keyup.enter="login"
            autocomplete="email"
          />
        </div>

        <div class="form-group">
          <label class="form-label">รหัสผ่าน</label>
          <div style="position:relative;">
            <input
              v-model="form.password"
              :type="showPwd ? 'text' : 'password'"
              class="form-control"
              placeholder="••••••••"
              @keyup.enter="login"
              autocomplete="current-password"
              style="padding-right:3rem;"
            />
            <button
              @click="showPwd = !showPwd"
              type="button"
              style="position:absolute;right:.75rem;top:50%;transform:translateY(-50%);background:none;border:none;font-size:1.1rem;color:var(--gray-400);"
            >{{ showPwd ? '🙈' : '👁️' }}</button>
          </div>
        </div>

        <button
          class="btn btn-primary btn-block btn-lg"
          :disabled="loading"
          @click="login"
          style="margin-top:.5rem;"
        >
          <span v-if="loading" class="spinner" style="width:18px;height:18px;border-width:2px;" />
          <span v-else>เข้าสู่ระบบ →</span>
        </button>

        <div class="auth-divider">หรือ</div>

        <!-- ข้อมูลทดสอบ -->
        <div style="background:var(--gray-50);border:1px solid var(--gray-200);border-radius:10px;padding:1rem;margin-bottom:1rem;">
          <p style="font-size:.75rem;font-weight:700;color:var(--gray-500);text-transform:uppercase;letter-spacing:.06em;margin-bottom:.625rem;">บัญชีทดสอบ</p>
          <div style="display:flex;flex-direction:column;gap:.5rem;">
            <button class="btn btn-secondary btn-sm" @click="fillAdmin">
              👑 ใช้บัญชีผู้ดูแลระบบ (admin@company.com)
            </button>
          </div>
        </div>

        <div class="auth-footer">
          ยังไม่มีบัญชี?
          <router-link to="/register">สมัครสมาชิกฟรี →</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api.js'

const router = useRouter()

const form    = reactive({ email: '', password: '' })
const error   = ref('')
const loading = ref(false)
const showPwd = ref(false)

const features = [
  { icon: '📅', text: 'จองห้องประชุมแบบเรียลไทม์' },
  { icon: '🔒', text: 'ป้องกันการจองซ้ำอัตโนมัติ' },
  { icon: '📊', text: 'รายงานสถิติการใช้งาน' }
]

const fillAdmin = () => {
  form.email = 'admin@company.com'
  form.password = 'admin123'
}

const login = async () => {
  if (!form.email || !form.password) {
    error.value = 'กรุณากรอกอีเมลและรหัสผ่าน'
    return
  }
  try {
    loading.value = true
    error.value = ''
    const { data } = await api.post('/auth/login', form)
    if (data.success) {
      localStorage.setItem('token', data.data.token)
      localStorage.setItem('user', JSON.stringify(data.data.user))
      router.push('/')
    }
  } catch (err) {
    error.value = err.response?.data?.message || 'เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง'
  } finally {
    loading.value = false
  }
}
</script>
