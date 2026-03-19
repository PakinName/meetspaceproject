<template>
  <div class="auth-wrapper">
    <div class="auth-left">
      <div class="auth-illustration">
        <span class="emoji-big">🚀</span>
        <h1>เข้าร่วมทีมของคุณ</h1>
        <p>สร้างบัญชีและเริ่มจองห้องประชุมได้ทันที ไม่ต้องตั้งค่าเพิ่มเติม</p>
      </div>
    </div>

    <div class="auth-right">
      <div class="auth-box">
        <div class="auth-logo">
          <span>🏢</span>
          <div><h2>RoomBook</h2><p>ระบบจองห้องประชุม</p></div>
        </div>

        <h1 class="auth-title">สมัครสมาชิก</h1>
        <p class="auth-subtitle">กรอกข้อมูลของคุณเพื่อเริ่มใช้งาน</p>

        <div v-if="error"   class="alert alert-error">⚠️ {{ error }}</div>
        <div v-if="success" class="alert alert-success">✅ {{ success }}</div>

        <div class="form-group">
          <label class="form-label">ชื่อ-นามสกุล <span>*</span></label>
          <input v-model="form.name" type="text" class="form-control" placeholder="สมชาย ใจดี" />
        </div>

        <div class="form-group">
          <label class="form-label">อีเมล <span>*</span></label>
          <input v-model="form.email" type="email" class="form-control" placeholder="somchai@company.com" />
        </div>

        <div class="form-group">
          <label class="form-label">แผนก</label>
          <select v-model="form.department" class="form-control">
            <option value="">เลือกแผนก</option>
            <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
          </select>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">รหัสผ่าน <span>*</span></label>
            <input v-model="form.password" :type="showPwd ? 'text' : 'password'" class="form-control" placeholder="อย่างน้อย 6 ตัวอักษร" />
          </div>
          <div class="form-group">
            <label class="form-label">ยืนยันรหัสผ่าน <span>*</span></label>
            <input v-model="form.confirmPassword" :type="showPwd ? 'text' : 'password'" class="form-control" placeholder="กรอกรหัสผ่านอีกครั้ง" />
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:.5rem;margin-bottom:1rem;">
          <input type="checkbox" id="showPwd" v-model="showPwd" style="cursor:pointer;" />
          <label for="showPwd" style="font-size:.875rem;color:var(--gray-600);cursor:pointer;">แสดงรหัสผ่าน</label>
        </div>

        <div v-if="form.password" style="margin-bottom:1rem;">
          <div style="height:6px;border-radius:3px;background:var(--gray-200);overflow:hidden;">
            <div :style="`width:${pwdStrength.pct}%;background:${pwdStrength.color};height:100%;border-radius:3px;transition:all .3s;`" />
          </div>
          <p style="font-size:.75rem;margin-top:.25rem;" :style="`color:${pwdStrength.color}`">{{ pwdStrength.label }}</p>
        </div>

        <button class="btn btn-primary btn-block btn-lg" :disabled="loading" @click="register">
          <span v-if="loading" class="spinner" style="width:18px;height:18px;border-width:2px;" />
          <span v-else>สมัครสมาชิก →</span>
        </button>

        <div class="auth-footer">
          มีบัญชีอยู่แล้ว?
          <router-link to="/login">เข้าสู่ระบบ →</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api.js'

const router = useRouter()
const form = reactive({ name: '', email: '', password: '', confirmPassword: '', department: '' })
const error   = ref('')
const success = ref('')
const loading = ref(false)
const showPwd = ref(false)

const departments = ['วิศวกรรม','การตลาด','ฝ่ายขาย','ทรัพยากรบุคคล','การเงิน','ปฏิบัติการ','ออกแบบ','กฎหมาย','ผลิตภัณฑ์','ไอที']

const pwdStrength = computed(() => {
  const p = form.password
  if (!p) return { pct: 0, color: '#e2e8f0', label: '' }
  let score = 0
  if (p.length >= 6)  score++
  if (p.length >= 10) score++
  if (/[A-Z]/.test(p)) score++
  if (/[0-9]/.test(p)) score++
  if (/[^A-Za-z0-9]/.test(p)) score++
  const map = [
    { pct: 20,  color: '#ef4444', label: 'อ่อนมาก' },
    { pct: 40,  color: '#f59e0b', label: 'อ่อน' },
    { pct: 60,  color: '#eab308', label: 'ปานกลาง' },
    { pct: 80,  color: '#22c55e', label: 'แข็งแกร่ง' },
    { pct: 100, color: '#10b981', label: 'แข็งแกร่งมาก' }
  ]
  return map[Math.min(score, 4)]
})

const register = async () => {
  error.value = ''
  if (!form.name || !form.email || !form.password) { error.value = 'กรุณากรอกชื่อ อีเมล และรหัสผ่าน'; return }
  if (form.password.length < 6) { error.value = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'; return }
  if (form.password !== form.confirmPassword) { error.value = 'รหัสผ่านไม่ตรงกัน'; return }
  try {
    loading.value = true
    const { data } = await api.post('/auth/register', { name: form.name, email: form.email, password: form.password, department: form.department })
    if (data.success) {
      localStorage.setItem('token', data.data.token)
      localStorage.setItem('user', JSON.stringify(data.data.user))
      router.push('/')
    }
  } catch (err) {
    error.value = err.response?.data?.message || 'สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่'
  } finally {
    loading.value = false
  }
}
</script>
