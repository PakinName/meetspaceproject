<template>
  <div>
    <!-- การ์ดสถิติ -->
    <div class="grid-4 mb-3">
      <div class="stat-card" v-for="s in stats" :key="s.label">
        <div class="stat-icon" :class="s.color">{{ s.icon }}</div>
        <div class="stat-info">
          <div class="stat-value">{{ s.value }}</div>
          <div class="stat-label">{{ s.label }}</div>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <!-- ตารางวันนี้ -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">📅 ตารางวันนี้</h3>
          <span class="badge badge-primary">{{ todayBookings.length }} รายการ</span>
        </div>
        <div class="card-body" style="padding:0;">
          <div v-if="loadingToday" class="loading-spinner"><div class="spinner" /> กำลังโหลด...</div>
          <div v-else-if="todayBookings.length === 0" class="empty-state" style="padding:2.5rem;">
            <div class="empty-icon">🌤️</div>
            <div class="empty-title">ไม่มีการประชุมวันนี้</div>
            <div class="empty-text">ตารางงานของคุณว่างสำหรับวันนี้</div>
          </div>
          <div v-else>
            <div v-for="b in todayBookings" :key="b.id"
              style="display:flex;align-items:center;gap:1rem;padding:1rem 1.5rem;border-bottom:1px solid var(--gray-100);">
              <div style="text-align:center;min-width:48px;">
                <div style="font-size:.75rem;color:var(--gray-500);font-weight:600;">{{ b.start_time }}</div>
                <div style="font-size:.65rem;color:var(--gray-400);">{{ b.end_time }}</div>
              </div>
              <div style="width:3px;height:40px;background:var(--primary);border-radius:2px;"></div>
              <div style="flex:1;min-width:0;">
                <div style="font-weight:600;font-size:.9375rem;color:var(--gray-900);" class="truncate">{{ b.title }}</div>
                <div style="font-size:.8rem;color:var(--gray-500);">🚪 {{ b.room_name }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- การดำเนินการด่วน -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">🚀 เมนูลัด</h3>
        </div>
        <div class="card-body">
          <div style="display:flex;flex-direction:column;gap:1rem;">
            <router-link to="/rooms" class="btn btn-primary btn-lg">📅 ดูห้องและจองห้องประชุม</router-link>
            <router-link to="/bookings" class="btn btn-secondary btn-lg">📋 ดูการจองของฉัน</router-link>
            <router-link v-if="isAdmin" to="/admin" class="btn btn-lg" style="background:var(--gray-900);color:white;">
              ⚙️ แผงควบคุมผู้ดูแลระบบ
            </router-link>
          </div>

          <div class="separator" />

          <div style="background:var(--gray-50);border-radius:10px;padding:1.25rem;">
            <p style="font-size:.8rem;font-weight:700;color:var(--gray-500);text-transform:uppercase;letter-spacing:.06em;margin-bottom:.875rem;">ข้อมูลของคุณ</p>
            <div style="display:flex;flex-direction:column;gap:.625rem;">
              <div style="display:flex;justify-content:space-between;font-size:.9rem;">
                <span style="color:var(--gray-600);">ชื่อ</span>
                <span style="font-weight:600;color:var(--gray-900);">{{ user?.name }}</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:.9rem;">
                <span style="color:var(--gray-600);">สิทธิ์</span>
                <span class="badge" :class="user?.role === 'admin' ? 'badge-primary' : 'badge-gray'">
                  {{ user?.role === 'admin' ? '👑 ผู้ดูแลระบบ' : '👤 ผู้ใช้งาน' }}
                </span>
              </div>
              <div v-if="user?.department" style="display:flex;justify-content:space-between;font-size:.9rem;">
                <span style="color:var(--gray-600);">แผนก</span>
                <span style="font-weight:600;color:var(--gray-900);">{{ user.department }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- การจองล่าสุด -->
    <div class="card mt-3">
      <div class="card-header">
        <h3 class="card-title">🕐 การจองล่าสุด</h3>
        <router-link to="/bookings" class="btn btn-secondary btn-sm">ดูทั้งหมด</router-link>
      </div>
      <div class="card-body" style="padding:0;">
        <div v-if="loadingRecent" class="loading-spinner"><div class="spinner" /> กำลังโหลด...</div>
        <div v-else-if="recentBookings.length === 0" class="empty-state" style="padding:2.5rem;">
          <div class="empty-icon">📋</div>
          <div class="empty-title">ยังไม่มีการจอง</div>
          <div class="empty-text">เริ่มต้นด้วยการจองห้องประชุมห้องแรกของคุณ!</div>
          <router-link to="/rooms" class="btn btn-primary mt-2">จองห้องประชุม</router-link>
        </div>
        <div v-else class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>การประชุม</th>
                <th>ห้องประชุม</th>
                <th>วันที่</th>
                <th>เวลา</th>
                <th>สถานะ</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="b in recentBookings" :key="b.id">
                <td>
                  <div style="font-weight:600;color:var(--gray-900);">{{ b.title }}</div>
                  <div v-if="b.description" style="font-size:.8rem;color:var(--gray-500);max-width:200px;" class="truncate">{{ b.description }}</div>
                </td>
                <td>
                  <div>{{ b.room_name }}</div>
                  <div style="font-size:.8rem;color:var(--gray-500);">{{ b.room_location }}</div>
                </td>
                <td>{{ formatDate(b.date) }}</td>
                <td style="white-space:nowrap;">{{ b.start_time }} – {{ b.end_time }}</td>
                <td>
                  <span class="badge" :class="b.status === 'confirmed' ? 'badge-success' : 'badge-danger'">
                    {{ b.status === 'confirmed' ? '✅ ยืนยันแล้ว' : '❌ ยกเลิกแล้ว' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api.js'

const user        = computed(() => JSON.parse(localStorage.getItem('user') || 'null'))
const isAdmin     = computed(() => user.value?.role === 'admin')
const loadingToday  = ref(true)
const loadingRecent = ref(true)
const todayBookings  = ref([])
const recentBookings = ref([])
const statsData = ref({ rooms: {}, bookings: {} })

const stats = computed(() => [
  { icon: '🚪', color: 'blue',   value: statsData.value.rooms?.total      ?? '—', label: 'ห้องประชุมทั้งหมด' },
  { icon: '📅', color: 'purple', value: statsData.value.bookings?.total    ?? '—', label: 'การจองทั้งหมด' },
  { icon: '✅', color: 'green',  value: statsData.value.bookings?.confirmed ?? '—', label: 'การจองที่ยืนยัน' },
  { icon: '📆', color: 'amber',  value: statsData.value.bookings?.today    ?? '—', label: 'การจองวันนี้' }
])

const formatDate = d => new Date(d + 'T00:00:00').toLocaleDateString('th-TH', {
  month: 'short', day: 'numeric', year: 'numeric'
})

onMounted(async () => {
  try {
    if (isAdmin.value) {
      const [statsRes, todayRes, bookingsRes] = await Promise.all([
        api.get('/bookings/stats'),
        api.get('/bookings/today'),
        api.get('/bookings')
      ])
      statsData.value     = statsRes.data.data
      todayBookings.value  = todayRes.data.data
      recentBookings.value = bookingsRes.data.data.slice(0, 5)
    } else {
      const bookingsRes = await api.get('/bookings')
      recentBookings.value = bookingsRes.data.data.slice(0, 5)
      const today = new Date().toISOString().split('T')[0]
      todayBookings.value = bookingsRes.data.data.filter(b => b.date === today && b.status === 'confirmed')
      const roomsRes = await api.get('/rooms')
      statsData.value = {
        rooms:    { total: roomsRes.data.data.length },
        bookings: {
          total:     bookingsRes.data.data.length,
          confirmed: bookingsRes.data.data.filter(b => b.status === 'confirmed').length,
          today:     todayBookings.value.length
        }
      }
    }
  } catch (e) {
    console.error(e)
  } finally {
    loadingToday.value  = false
    loadingRecent.value = false
  }
})
</script>
