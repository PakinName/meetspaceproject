<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">ห้องประชุม</h1>
        <p class="page-subtitle">พบ {{ filteredRooms.length }} ห้อง</p>
      </div>
      <div style="display:flex;gap:.75rem;flex-wrap:wrap;">
        <input v-model="search" type="text" class="form-control" placeholder="🔍 ค้นหาห้องประชุม..." style="width:220px;" />
        <select v-model="filterStatus" class="form-control" style="width:160px;">
          <option value="">ทุกสถานะ</option>
          <option value="available">พร้อมใช้งาน</option>
          <option value="maintenance">ซ่อมบำรุง</option>
          <option value="inactive">ปิดใช้งาน</option>
        </select>
        <select v-model="filterCap" class="form-control" style="width:160px;">
          <option value="">ทุกขนาด</option>
          <option value="small">เล็ก (1–5 คน)</option>
          <option value="medium">กลาง (6–15 คน)</option>
          <option value="large">ใหญ่ (16+ คน)</option>
        </select>
      </div>
    </div>

    <div v-if="loading" class="loading-spinner"><div class="spinner" /> กำลังโหลดห้องประชุม...</div>

    <div v-else-if="filteredRooms.length === 0" class="empty-state">
      <div class="empty-icon">🚪</div>
      <div class="empty-title">ไม่พบห้องประชุม</div>
      <div class="empty-text">ลองเปลี่ยนคำค้นหาหรือตัวกรอง</div>
    </div>

    <div v-else class="room-grid">
      <RoomCard v-for="room in filteredRooms" :key="room.id" :room="room" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api.js'
import RoomCard from '../components/RoomCard.vue'

const rooms        = ref([])
const loading      = ref(true)
const search       = ref('')
const filterStatus = ref('')
const filterCap    = ref('')

const filteredRooms = computed(() => {
  let list = rooms.value
  if (search.value) {
    const q = search.value.toLowerCase()
    list = list.filter(r =>
      r.name.toLowerCase().includes(q) ||
      (r.location || '').toLowerCase().includes(q) ||
      (r.equipment || '').toLowerCase().includes(q)
    )
  }
  if (filterStatus.value) list = list.filter(r => r.status === filterStatus.value)
  if (filterCap.value) {
    list = list.filter(r => {
      if (filterCap.value === 'small')  return r.capacity <= 5
      if (filterCap.value === 'medium') return r.capacity >= 6 && r.capacity <= 15
      if (filterCap.value === 'large')  return r.capacity >= 16
      return true
    })
  }
  return list
})

onMounted(async () => {
  try {
    const { data } = await api.get('/rooms')
    rooms.value = data.data
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})
</script>
