<template>
  <aside class="sidebar" :class="{ open: sidebarOpen }">
    <div class="sidebar-brand">
      <span>🏢</span>
      <div class="sidebar-brand-text">
        <h3>RoomBook</h3>
        <p>ระบบจองห้องประชุม</p>
      </div>
    </div>

    <nav class="sidebar-nav">
      <div class="nav-section-title">เมนูหลัก</div>
      <router-link v-for="item in mainNav" :key="item.to" :to="item.to" custom v-slot="{ navigate, isActive }">
        <div class="nav-item" :class="{ active: isActive }" @click="() => { navigate(); closeSidebar(); }">
          <span class="nav-icon">{{ item.icon }}</span>
          <span>{{ item.label }}</span>
        </div>
      </router-link>

      <template v-if="isAdmin">
        <div class="nav-section-title">ผู้ดูแลระบบ</div>
        <router-link v-for="item in adminNav" :key="item.to" :to="item.to" custom v-slot="{ navigate, isActive }">
          <div class="nav-item" :class="{ active: isActive }" @click="() => { navigate(); closeSidebar(); }">
            <span class="nav-icon">{{ item.icon }}</span>
            <span>{{ item.label }}</span>
          </div>
        </router-link>
      </template>
    </nav>

    <div class="sidebar-footer">
      <div class="user-info">
        <div class="user-avatar">{{ initials }}</div>
        <div class="user-details">
          <h4>{{ user?.name }}</h4>
          <p>{{ user?.role === 'admin' ? '👑 ผู้ดูแลระบบ' : '👤 ผู้ใช้งาน' }}</p>
        </div>
      </div>
      <button class="btn btn-secondary btn-block btn-sm" @click="logout">
        🚪 ออกจากระบบ
      </button>
    </div>
  </aside>

  <div v-if="sidebarOpen" class="sidebar-overlay" @click="closeSidebar"
    style="position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:99;" />
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const sidebarOpen = ref(false)
const user = computed(() => JSON.parse(localStorage.getItem('user') || 'null'))
const isAdmin = computed(() => user.value?.role === 'admin')
const initials = computed(() => {
  const name = user.value?.name || ''
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
})

const mainNav = [
  { to: '/',         icon: '📊', label: 'หน้าหลัก' },
  { to: '/rooms',    icon: '🚪', label: 'ห้องประชุม' },
  { to: '/bookings', icon: '📅', label: 'การจองของฉัน' }
]
const adminNav = [
  { to: '/admin', icon: '⚙️', label: 'แผงควบคุม' }
]

const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}
const closeSidebar = () => { sidebarOpen.value = false }
defineExpose({ toggle: () => { sidebarOpen.value = !sidebarOpen.value } })
</script>
