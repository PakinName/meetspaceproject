<template>
  <div>
    <!-- สถิติ -->
    <div class="grid-4 mb-3">
      <div class="stat-card" v-for="s in statCards" :key="s.label">
        <div class="stat-icon" :class="s.color">{{ s.icon }}</div>
        <div class="stat-info">
          <div class="stat-value">{{ s.value }}</div>
          <div class="stat-label">{{ s.label }}</div>
        </div>
      </div>
    </div>

    <!-- แท็บ -->
    <div style="display:flex;gap:.5rem;margin-bottom:1.5rem;border-bottom:2px solid var(--gray-200);padding-bottom:0;">
      <button v-for="tab in tabs" :key="tab.key" class="btn"
        :style="activeTab === tab.key
          ? 'border-bottom:3px solid var(--primary);border-radius:0;color:var(--primary);background:none;font-weight:700;margin-bottom:-2px;'
          : 'border-radius:0;background:none;color:var(--gray-500);border-bottom:3px solid transparent;margin-bottom:-2px;'"
        @click="activeTab = tab.key">
        {{ tab.icon }} {{ tab.label }}
      </button>
    </div>

    <!-- ══ แท็บห้องประชุม ══════════════════════════════════════════════════════ -->
    <div v-if="activeTab === 'rooms'">
      <div class="page-header" style="margin-bottom:1.25rem;">
        <div>
          <h2 style="font-size:1.25rem;font-weight:700;">จัดการห้องประชุม</h2>
          <p class="page-subtitle">ทั้งหมด {{ rooms.length }} ห้อง</p>
        </div>
        <button class="btn btn-primary" @click="openRoomModal()">➕ เพิ่มห้องใหม่</button>
      </div>

      <div v-if="loadingRooms" class="loading-spinner"><div class="spinner" /> กำลังโหลด...</div>
      <div v-else class="card">
        <div class="card-body" style="padding:0;">
          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr>
                  <th>ห้องประชุม</th>
                  <th>สถานที่</th>
                  <th>ความจุ</th>
                  <th>อุปกรณ์</th>
                  <th>สถานะ</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="r in rooms" :key="r.id">
                  <td>
                    <div style="display:flex;align-items:center;gap:.75rem;">
                      <div style="width:40px;height:40px;border-radius:8px;background:linear-gradient(135deg,#667eea,#764ba2);display:flex;align-items:center;justify-content:center;font-size:1.125rem;overflow:hidden;flex-shrink:0;">
                        <img v-if="r.image" :src="r.image" style="width:100%;height:100%;object-fit:cover;" />
                        <span v-else>🚪</span>
                      </div>
                      <span style="font-weight:600;">{{ r.name }}</span>
                    </div>
                  </td>
                  <td style="color:var(--gray-600);">{{ r.location || '—' }}</td>
                  <td>👥 {{ r.capacity }} คน</td>
                  <td style="max-width:200px;" class="truncate">{{ r.equipment || '—' }}</td>
                  <td>
                    <span class="badge" :class="{
                      'badge-success': r.status === 'available',
                      'badge-warning': r.status === 'maintenance',
                      'badge-gray':    r.status === 'inactive'
                    }">{{ { available: 'พร้อมใช้', maintenance: 'ซ่อมบำรุง', inactive: 'ปิดใช้' }[r.status] }}</span>
                  </td>
                  <td>
                    <div style="display:flex;gap:.5rem;">
                      <button class="btn btn-secondary btn-sm" @click="openRoomModal(r)">✏️ แก้ไข</button>
                      <button class="btn btn-danger btn-sm" @click="confirmDeleteRoom(r)">🗑️</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ══ แท็บการจอง ══════════════════════════════════════════════════════════ -->
    <div v-if="activeTab === 'bookings'">
      <div class="page-header" style="margin-bottom:1.25rem;">
        <div>
          <h2 style="font-size:1.25rem;font-weight:700;">การจองทั้งหมด</h2>
          <p class="page-subtitle">{{ filteredBookings.length }} รายการ</p>
        </div>
        <div style="display:flex;gap:.75rem;">
          <input v-model="bookingSearch" type="text" class="form-control" placeholder="🔍 ค้นหา..." style="width:180px;" />
          <select v-model="bookingFilter" class="form-control" style="width:160px;">
            <option value="">ทุกสถานะ</option>
            <option value="confirmed">ยืนยันแล้ว</option>
            <option value="cancelled">ยกเลิกแล้ว</option>
          </select>
        </div>
      </div>

      <div v-if="loadingBookings" class="loading-spinner"><div class="spinner" /> กำลังโหลด...</div>
      <div v-else class="card">
        <div class="card-body" style="padding:0;">
          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>การประชุม</th>
                  <th>ผู้จอง</th>
                  <th>ห้องประชุม</th>
                  <th>วันและเวลา</th>
                  <th>สถานะ</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="b in filteredBookings" :key="b.id">
                  <td style="color:var(--gray-400);font-size:.8rem;">#{{ b.id }}</td>
                  <td>
                    <div style="font-weight:600;">{{ b.title }}</div>
                    <div v-if="b.description" class="truncate" style="font-size:.8rem;color:var(--gray-500);max-width:150px;">{{ b.description }}</div>
                  </td>
                  <td>
                    <div style="font-weight:500;">{{ b.user_name }}</div>
                    <div style="font-size:.8rem;color:var(--gray-500);">{{ b.department }}</div>
                  </td>
                  <td>
                    <div>{{ b.room_name }}</div>
                    <div style="font-size:.8rem;color:var(--gray-500);">📍 {{ b.room_location }}</div>
                  </td>
                  <td style="white-space:nowrap;">
                    <div>{{ formatDate(b.date) }}</div>
                    <div style="font-size:.8rem;color:var(--gray-500);">{{ b.start_time }} – {{ b.end_time }}</div>
                  </td>
                  <td>
                    <span class="badge" :class="b.status === 'confirmed' ? 'badge-success' : 'badge-danger'">
                      {{ b.status === 'confirmed' ? '✅ ยืนยันแล้ว' : '❌ ยกเลิกแล้ว' }}
                    </span>
                  </td>
                  <td>
                    <button v-if="b.status === 'confirmed'" class="btn btn-danger btn-sm"
                      :disabled="cancelling === b.id" @click="cancelBooking(b)">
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
    </div>

    <!-- ══ แท็บผู้ใช้งาน ════════════════════════════════════════════════════════ -->
    <div v-if="activeTab === 'users'">
      <div class="page-header" style="margin-bottom:1.25rem;">
        <div>
          <h2 style="font-size:1.25rem;font-weight:700;">ผู้ใช้งานระบบ</h2>
          <p class="page-subtitle">{{ users.length }} บัญชี</p>
        </div>
      </div>

      <div v-if="loadingUsers" class="loading-spinner"><div class="spinner" /> กำลังโหลด...</div>
      <div v-else class="card">
        <div class="card-body" style="padding:0;">
          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr>
                  <th>ผู้ใช้งาน</th>
                  <th>อีเมล</th>
                  <th>แผนก</th>
                  <th>สิทธิ์</th>
                  <th>วันที่สมัคร</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="u in users" :key="u.id">
                  <td>
                    <div style="display:flex;align-items:center;gap:.75rem;">
                      <div style="width:36px;height:36px;background:var(--primary);border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:.875rem;flex-shrink:0;">
                        {{ initials(u.name) }}
                      </div>
                      <span style="font-weight:600;">{{ u.name }}</span>
                    </div>
                  </td>
                  <td style="color:var(--gray-600);">{{ u.email }}</td>
                  <td>{{ u.department || '—' }}</td>
                  <td>
                    <span class="badge" :class="u.role === 'admin' ? 'badge-primary' : 'badge-gray'">
                      {{ u.role === 'admin' ? '👑 ผู้ดูแลระบบ' : '👤 ผู้ใช้งาน' }}
                    </span>
                  </td>
                  <td style="color:var(--gray-500);font-size:.875rem;">{{ formatDate(u.created_at?.split('T')[0]) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ══ Modal เพิ่ม/แก้ไขห้อง ════════════════════════════════════════════════ -->
    <div v-if="showRoomModal" class="modal-backdrop" @click.self="closeRoomModal">
      <div class="modal modal-lg">
        <div class="modal-header">
          <h3 class="modal-title">{{ editingRoom ? '✏️ แก้ไขห้องประชุม' : '➕ เพิ่มห้องประชุมใหม่' }}</h3>
          <button class="modal-close" @click="closeRoomModal">✕</button>
        </div>
        <div class="modal-body">
          <div v-if="roomFormError" class="alert alert-error">⚠️ {{ roomFormError }}</div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ชื่อห้อง <span>*</span></label>
              <input v-model="roomForm.name" class="form-control" placeholder="เช่น ห้องประชุมใหญ่" />
            </div>
            <div class="form-group">
              <label class="form-label">ความจุ (คน) <span>*</span></label>
              <input v-model="roomForm.capacity" type="number" min="1" class="form-control" placeholder="เช่น 10" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">สถานที่</label>
              <input v-model="roomForm.location" class="form-control" placeholder="เช่น ชั้น 3 อาคาร A" />
            </div>
            <div class="form-group">
              <label class="form-label">สถานะ</label>
              <select v-model="roomForm.status" class="form-control">
                <option value="available">พร้อมใช้งาน</option>
                <option value="maintenance">ซ่อมบำรุง</option>
                <option value="inactive">ปิดใช้งาน</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">อุปกรณ์</label>
            <textarea v-model="roomForm.equipment" class="form-control" placeholder="โปรเจกเตอร์, ไวท์บอร์ด, วิดีโอคอนเฟอเรนซ์..." rows="2" />
            <p class="form-hint">คั่นรายการด้วยเครื่องหมายจุลภาค (,)</p>
          </div>
          <div class="form-group">
            <label class="form-label">รูปภาพห้อง</label>
            <input type="file" accept="image/*" class="form-control" @change="handleImageSelect" />
            <p class="form-hint">ขนาดสูงสุด 5MB รองรับ JPG, PNG, GIF, WebP</p>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeRoomModal">ยกเลิก</button>
          <button class="btn btn-primary" :disabled="savingRoom" @click="saveRoom">
            <span v-if="savingRoom" class="spinner" style="width:16px;height:16px;border-width:2px;" />
            <span v-else>{{ editingRoom ? '💾 บันทึกการเปลี่ยนแปลง' : '➕ สร้างห้องประชุม' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ══ Modal ยืนยันลบ ═══════════════════════════════════════════════════════ -->
    <div v-if="deleteTarget" class="modal-backdrop" @click.self="deleteTarget = null">
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title">🗑️ ลบห้องประชุม</h3>
          <button class="modal-close" @click="deleteTarget = null">✕</button>
        </div>
        <div class="modal-body">
          <p style="color:var(--gray-700);line-height:1.7;">
            คุณต้องการลบห้องประชุม <strong>"{{ deleteTarget.name }}"</strong> ใช่หรือไม่?
            การจองทั้งหมดที่เกี่ยวข้องจะถูกลบออกด้วย
          </p>
          <p style="color:var(--danger);font-size:.875rem;margin-top:.75rem;font-weight:600;">
            ⚠️ การดำเนินการนี้ไม่สามารถยกเลิกได้
          </p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="deleteTarget = null">ยกเลิก</button>
          <button class="btn btn-danger" :disabled="deletingRoom" @click="deleteRoom">
            {{ deletingRoom ? 'กำลังลบ...' : '🗑️ ยืนยันการลบ' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, reactive } from 'vue'
import api from '../api.js'

const tabs = [
  { key: 'rooms',    icon: '🚪', label: 'ห้องประชุม' },
  { key: 'bookings', icon: '📅', label: 'การจองทั้งหมด' },
  { key: 'users',    icon: '👥', label: 'ผู้ใช้งาน' }
]
const activeTab = ref('rooms')

const statsData = ref({ bookings: {}, rooms: {} })
const statCards = computed(() => [
  { icon: '🚪', color: 'blue',   value: statsData.value.rooms?.total      ?? '—', label: 'ห้องประชุมทั้งหมด' },
  { icon: '📅', color: 'purple', value: statsData.value.bookings?.total    ?? '—', label: 'การจองทั้งหมด' },
  { icon: '✅', color: 'green',  value: statsData.value.bookings?.confirmed ?? '—', label: 'ยืนยันแล้ว' },
  { icon: '📆', color: 'amber',  value: statsData.value.bookings?.today    ?? '—', label: 'การจองวันนี้' }
])

// ── ห้องประชุม ───────────────────────────────────────────────────────────────
const rooms         = ref([])
const loadingRooms  = ref(true)
const showRoomModal = ref(false)
const editingRoom   = ref(null)
const savingRoom    = ref(false)
const deleteTarget  = ref(null)
const deletingRoom  = ref(false)
const roomFormError = ref('')
const selectedImage = ref(null)

const roomForm = reactive({ name: '', capacity: 10, location: '', equipment: '', status: 'available' })

const openRoomModal = (room = null) => {
  editingRoom.value = room
  roomFormError.value = ''
  selectedImage.value = null
  if (room) {
    Object.assign(roomForm, { name: room.name, capacity: room.capacity, location: room.location || '', equipment: room.equipment || '', status: room.status })
  } else {
    Object.assign(roomForm, { name: '', capacity: 10, location: '', equipment: '', status: 'available' })
  }
  showRoomModal.value = true
}
const closeRoomModal = () => { showRoomModal.value = false; editingRoom.value = null }
const handleImageSelect = e => { selectedImage.value = e.target.files[0] || null }

const saveRoom = async () => {
  if (!roomForm.name || !roomForm.capacity) { roomFormError.value = 'กรุณากรอกชื่อห้องและความจุ'; return }
  savingRoom.value = true
  roomFormError.value = ''
  try {
    const fd = new FormData()
    fd.append('name',      roomForm.name)
    fd.append('capacity',  roomForm.capacity)
    fd.append('location',  roomForm.location)
    fd.append('equipment', roomForm.equipment)
    fd.append('status',    roomForm.status)
    if (selectedImage.value) fd.append('image', selectedImage.value)
    const config = { headers: { 'Content-Type': 'multipart/form-data' } }
    if (editingRoom.value) {
      await api.put(`/rooms/${editingRoom.value.id}`, fd, config)
    } else {
      await api.post('/rooms', fd, config)
    }
    await loadRooms()
    closeRoomModal()
  } catch (e) {
    roomFormError.value = e.response?.data?.message || 'ไม่สามารถบันทึกข้อมูลได้'
  } finally {
    savingRoom.value = false
  }
}

const confirmDeleteRoom = r => { deleteTarget.value = r }
const deleteRoom = async () => {
  if (!deleteTarget.value) return
  deletingRoom.value = true
  try {
    await api.delete(`/rooms/${deleteTarget.value.id}`)
    await loadRooms()
    deleteTarget.value = null
  } catch (e) {
    console.error(e)
  } finally {
    deletingRoom.value = false
  }
}

const loadRooms = async () => {
  loadingRooms.value = true
  try {
    const { data } = await api.get('/rooms')
    rooms.value = data.data
  } finally {
    loadingRooms.value = false
  }
}

// ── การจอง ───────────────────────────────────────────────────────────────────
const bookings        = ref([])
const loadingBookings = ref(true)
const cancelling      = ref(null)
const bookingSearch   = ref('')
const bookingFilter   = ref('')

const filteredBookings = computed(() => {
  let list = bookings.value
  if (bookingFilter.value) list = list.filter(b => b.status === bookingFilter.value)
  if (bookingSearch.value) {
    const q = bookingSearch.value.toLowerCase()
    list = list.filter(b =>
      b.title.toLowerCase().includes(q) ||
      b.user_name.toLowerCase().includes(q) ||
      b.room_name.toLowerCase().includes(q)
    )
  }
  return list
})

const cancelBooking = async b => {
  cancelling.value = b.id
  try {
    await api.delete(`/bookings/${b.id}`)
    b.status = 'cancelled'
  } catch (e) {
    console.error(e)
  } finally {
    cancelling.value = null
  }
}

const loadBookings = async () => {
  loadingBookings.value = true
  try {
    const { data } = await api.get('/bookings')
    bookings.value = data.data
  } finally {
    loadingBookings.value = false
  }
}

// ── ผู้ใช้งาน ─────────────────────────────────────────────────────────────────
const users       = ref([])
const loadingUsers = ref(true)
const loadUsers   = async () => {
  loadingUsers.value = true
  try {
    const { data } = await api.get('/users')
    users.value = data.data
  } finally {
    loadingUsers.value = false
  }
}

// ── ฟังก์ชันช่วยเหลือ ──────────────────────────────────────────────────────────
const initials  = name => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'
const formatDate = d => {
  if (!d) return '—'
  return new Date(d + 'T00:00:00').toLocaleDateString('th-TH', { month: 'short', day: 'numeric', year: 'numeric' })
}

onMounted(async () => {
  await Promise.all([loadRooms(), loadBookings(), loadUsers()])
  try {
    const { data } = await api.get('/bookings/stats')
    statsData.value = data.data
  } catch (e) { console.error(e) }
})
</script>
