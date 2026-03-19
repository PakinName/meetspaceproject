<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">การจองของฉัน</h1>
        <p class="page-subtitle">พบ {{ filteredBookings.length }} รายการ</p>
      </div>
      <div style="display:flex;gap:.75rem;flex-wrap:wrap;">
        <input v-model="search" type="text" class="form-control" placeholder="🔍 ค้นหา..." style="width:200px;" />
        <select v-model="filterStatus" class="form-control" style="width:160px;">
          <option value="">ทุกสถานะ</option>
          <option value="confirmed">ยืนยันแล้ว</option>
          <option value="cancelled">ยกเลิกแล้ว</option>
        </select>
      </div>
    </div>

    <div v-if="loading" class="loading-spinner"><div class="spinner" /> กำลังโหลด...</div>

    <div v-else-if="filteredBookings.length === 0" class="empty-state">
      <div class="empty-icon">📅</div>
      <div class="empty-title">ยังไม่มีการจอง</div>
      <div class="empty-text">คุณยังไม่เคยจองห้องประชุม ลองดูห้องที่พร้อมใช้งานได้เลย</div>
      <router-link to="/rooms" class="btn btn-primary mt-2">ดูห้องประชุม</router-link>
    </div>

    <div v-else class="card">
      <div class="card-body" style="padding:0;">
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>#</th>
                <th>การประชุม</th>
                <th>ห้องประชุม</th>
                <th>วันที่</th>
                <th>เวลา</th>
                <th>สถานะ</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="b in filteredBookings" :key="b.id">
                <td style="color:var(--gray-400);font-size:.8rem;">#{{ b.id }}</td>
                <td>
                  <div style="font-weight:600;color:var(--gray-900);">{{ b.title }}</div>
                  <div v-if="b.description" style="font-size:.8rem;color:var(--gray-500);max-width:200px;" class="truncate">{{ b.description }}</div>
                </td>
                <td>
                  <div style="font-weight:500;">{{ b.room_name }}</div>
                  <div style="font-size:.8rem;color:var(--gray-500);">📍 {{ b.room_location }}</div>
                </td>
                <td>
                  <div>{{ formatDate(b.date) }}</div>
                  <div style="font-size:.75rem;color:var(--gray-500);">{{ isPast(b.date) ? '(ผ่านแล้ว)' : getDaysUntil(b.date) }}</div>
                </td>
                <td style="white-space:nowrap;">{{ b.start_time }} – {{ b.end_time }}</td>
                <td>
                  <span class="badge" :class="b.status === 'confirmed' ? 'badge-success' : 'badge-danger'">
                    {{ b.status === 'confirmed' ? '✅ ยืนยันแล้ว' : '❌ ยกเลิกแล้ว' }}
                  </span>
                </td>
                <td>
                  <button v-if="b.status === 'confirmed' && !isPast(b.date)"
                    class="btn btn-danger btn-sm" :disabled="cancelling === b.id" @click="cancelBooking(b)">
                    {{ cancelling === b.id ? '...' : '❌ ยกเลิก' }}
                  </button>
                  <span v-else style="color:var(--gray-400);font-size:.8rem;">—</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal ยืนยันยกเลิก -->
    <div v-if="cancelTarget" class="modal-backdrop" @click.self="cancelTarget = null">
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title">❌ ยืนยันการยกเลิก</h3>
          <button class="modal-close" @click="cancelTarget = null">✕</button>
        </div>
        <div class="modal-body">
          <p style="color:var(--gray-700);line-height:1.7;">
            คุณต้องการยกเลิกการจอง <strong>"{{ cancelTarget.title }}"</strong>
            ในห้อง <strong>{{ cancelTarget.room_name }}</strong>
            วันที่ <strong>{{ formatDate(cancelTarget.date) }}</strong> ใช่หรือไม่?
          </p>
          <p style="color:var(--gray-500);font-size:.875rem;margin-top:.75rem;">⚠️ การดำเนินการนี้ไม่สามารถยกเลิกได้</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="cancelTarget = null">ไม่ยกเลิก</button>
          <button class="btn btn-danger" :disabled="cancelling" @click="confirmCancel">
            {{ cancelling ? 'กำลังยกเลิก...' : 'ใช่ ยกเลิกการจอง' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api.js'

const bookings     = ref([])
const loading      = ref(true)
const cancelling   = ref(null)
const cancelTarget = ref(null)
const search       = ref('')
const filterStatus = ref('')

const filteredBookings = computed(() => {
  let list = bookings.value
  if (filterStatus.value) list = list.filter(b => b.status === filterStatus.value)
  if (search.value) {
    const q = search.value.toLowerCase()
    list = list.filter(b =>
      b.title.toLowerCase().includes(q) ||
      b.room_name.toLowerCase().includes(q) ||
      (b.description || '').toLowerCase().includes(q)
    )
  }
  return list
})

const formatDate = d => new Date(d + 'T00:00:00').toLocaleDateString('th-TH', {
  weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
})
const isPast = date => date < new Date().toISOString().split('T')[0]
const getDaysUntil = date => {
  const diff = Math.round((new Date(date + 'T00:00:00') - new Date()) / (1000 * 60 * 60 * 24))
  if (diff === 0) return 'วันนี้'
  if (diff === 1) return 'พรุ่งนี้'
  return `อีก ${diff} วัน`
}

const cancelBooking = b => { cancelTarget.value = b }
const confirmCancel = async () => {
  if (!cancelTarget.value) return
  cancelling.value = cancelTarget.value.id
  try {
    await api.delete(`/bookings/${cancelTarget.value.id}`)
    const b = bookings.value.find(x => x.id === cancelTarget.value.id)
    if (b) b.status = 'cancelled'
    cancelTarget.value = null
  } catch (e) {
    console.error(e)
  } finally {
    cancelling.value = null
  }
}

onMounted(async () => {
  try {
    const { data } = await api.get('/bookings')
    bookings.value = data.data
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})
</script>
