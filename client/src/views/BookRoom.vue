<template>
  <div>
    <div class="page-header">
      <div>
        <button class="btn btn-secondary btn-sm" @click="$router.back()" style="margin-bottom:.75rem;">← กลับ</button>
        <h1 class="page-title">จองห้องประชุม</h1>
      </div>
    </div>

    <div v-if="loading" class="loading-spinner"><div class="spinner" /> กำลังโหลดข้อมูลห้อง...</div>

    <div v-else-if="!room" class="empty-state">
      <div class="empty-icon">❌</div>
      <div class="empty-title">ไม่พบห้องประชุม</div>
      <router-link to="/rooms" class="btn btn-primary mt-2">กลับไปดูห้องประชุม</router-link>
    </div>

    <div v-else style="display:grid;grid-template-columns:1fr 400px;gap:1.5rem;align-items:start;">
      <!-- ข้อมูลห้อง -->
      <div>
        <div class="card mb-2">
          <div class="room-image" style="height:240px;">
            <img v-if="room.image" :src="room.image" :alt="room.name" />
            <span v-else style="font-size:5rem;">🏛️</span>
          </div>
          <div class="card-body">
            <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:1rem;">
              <div>
                <h2 style="font-size:1.5rem;font-weight:800;color:var(--gray-900);margin-bottom:.25rem;">{{ room.name }}</h2>
                <p style="color:var(--gray-500);display:flex;align-items:center;gap:.5rem;">
                  📍 {{ room.location || 'ไม่ระบุสถานที่' }}
                </p>
              </div>
              <span class="badge" :class="room.status === 'available' ? 'badge-success' : 'badge-warning'">
                {{ room.status === 'available' ? '✅ พร้อมใช้งาน' : '⚠️ ' + room.status }}
              </span>
            </div>

            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:1rem;margin-bottom:1.25rem;">
              <div style="background:var(--gray-50);border-radius:10px;padding:1rem;text-align:center;">
                <div style="font-size:1.75rem;">👥</div>
                <div style="font-size:1.25rem;font-weight:800;color:var(--gray-900);">{{ room.capacity }}</div>
                <div style="font-size:.8rem;color:var(--gray-500);">ความจุ (คน)</div>
              </div>
              <div style="background:var(--gray-50);border-radius:10px;padding:1rem;text-align:center;">
                <div style="font-size:1.75rem;">✅</div>
                <div style="font-size:1.25rem;font-weight:800;color:var(--success);">พร้อมใช้</div>
                <div style="font-size:.8rem;color:var(--gray-500);">สถานะ</div>
              </div>
            </div>

            <div v-if="room.equipment">
              <p style="font-size:.8rem;font-weight:700;color:var(--gray-500);text-transform:uppercase;letter-spacing:.06em;margin-bottom:.75rem;">อุปกรณ์</p>
              <div style="display:flex;flex-wrap:wrap;gap:.5rem;">
                <span v-for="eq in equipmentList" :key="eq" class="badge badge-primary">{{ eq }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- การจองที่มีอยู่แล้ว -->
        <div class="card" v-if="existingBookings.length > 0">
          <div class="card-header">
            <h3 class="card-title">📋 การจองในวันที่เลือก</h3>
          </div>
          <div class="card-body" style="padding:0;">
            <div v-for="b in existingBookings" :key="b.id"
              style="display:flex;align-items:center;gap:1rem;padding:.875rem 1.5rem;border-bottom:1px solid var(--gray-100);">
              <span style="font-size:1.25rem;">⏰</span>
              <div>
                <div style="font-weight:600;font-size:.9rem;">{{ b.title }}</div>
                <div style="font-size:.8rem;color:var(--gray-500);">{{ b.start_time }} – {{ b.end_time }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ฟอร์มจอง -->
      <div>
        <div v-if="success" class="alert alert-success">
          ✅ จองห้องสำเร็จแล้ว!
          <router-link to="/bookings" style="color:inherit;font-weight:700;text-decoration:underline;">ดูการจอง →</router-link>
        </div>
        <BookingForm v-if="room.status === 'available'" :roomId="room.id" @submit="handleBooking" />
        <div v-else class="alert alert-warning">⚠️ ห้องนี้ไม่พร้อมสำหรับการจองในขณะนี้</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../api.js'
import BookingForm from '../components/BookingForm.vue'

const route = useRoute()
const room    = ref(null)
const loading = ref(true)
const success = ref(false)
const allBookings = ref([])
const selectedDate = ref(new Date().toISOString().split('T')[0])

const equipmentList = computed(() =>
  (room.value?.equipment || '').split(',').map(e => e.trim()).filter(Boolean)
)
const existingBookings = computed(() =>
  allBookings.value.filter(b => b.date === selectedDate.value && b.status === 'confirmed')
)

onMounted(async () => {
  try {
    const [roomRes, bookingsRes] = await Promise.all([
      api.get(`/rooms/${route.params.id}`),
      api.get('/bookings')
    ])
    room.value = roomRes.data.data
    allBookings.value = bookingsRes.data.data.filter(b => b.room_id === room.value.id)
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})

const handleBooking = async (payload, { setLoading, setError, setSuccess, reset }) => {
  setLoading(true)
  selectedDate.value = payload.date
  try {
    const { data } = await api.post('/bookings', payload)
    if (data.success) {
      setSuccess('จองห้องสำเร็จ!')
      success.value = true
      reset()
      const res = await api.get('/bookings')
      allBookings.value = res.data.data.filter(b => b.room_id === room.value.id)
    }
  } catch (err) {
    setError(err.response?.data?.message || 'ไม่สามารถจองห้องได้ กรุณาลองใหม่')
  } finally {
    setLoading(false)
  }
}
</script>

<style scoped>
@media (max-width: 900px) {
  div[style*="grid-template-columns:1fr 400px"] {
    display: flex !important;
    flex-direction: column !important;
  }
}
</style>
