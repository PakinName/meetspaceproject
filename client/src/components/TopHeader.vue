<template>
  <header class="top-header">
    <div class="header-left">
      <h2>{{ pageTitle }}</h2>
      <p>{{ pageSubtitle }}</p>
    </div>
    <div class="header-right">
      <span class="header-date">{{ currentDate }}</span>
      <div class="badge badge-primary" v-if="user?.role === 'admin'">👑 ผู้ดูแลระบบ</div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const user = computed(() => JSON.parse(localStorage.getItem('user') || 'null'))

const pages = {
  Dashboard:      { title: 'หน้าหลัก',           subtitle: 'ภาพรวมการใช้งานระบบ' },
  Rooms:          { title: 'ห้องประชุม',           subtitle: 'ค้นหาและจองห้องประชุมที่ต้องการ' },
  BookRoom:       { title: 'จองห้องประชุม',        subtitle: 'กรอกรายละเอียดการจอง' },
  BookingHistory: { title: 'การจองของฉัน',         subtitle: 'ดูและจัดการการจองทั้งหมด' },
  AdminDashboard: { title: 'แผงควบคุมผู้ดูแลระบบ', subtitle: 'จัดการห้องประชุมและการจอง' }
}

const pageTitle    = computed(() => pages[route.name]?.title    || 'RoomBook')
const pageSubtitle = computed(() => pages[route.name]?.subtitle || '')

const currentDate = computed(() =>
  new Date().toLocaleDateString('th-TH', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })
)
</script>
