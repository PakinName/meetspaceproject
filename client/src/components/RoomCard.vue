<template>
  <div class="room-card">
    <div class="room-image">
      <img v-if="room.image" :src="room.image" :alt="room.name" />
      <span v-else>{{ roomEmoji }}</span>
    </div>

    <div class="room-body">
      <div class="flex items-center justify-between mb-1">
        <h3 class="room-name">{{ room.name }}</h3>
        <span class="badge" :class="statusClass">{{ statusLabel }}</span>
      </div>
      <p class="room-location">📍 {{ room.location || 'ไม่ระบุสถานที่' }}</p>
      <div class="room-meta">
        <div class="room-meta-item">👥 <span>{{ room.capacity }} คน</span></div>
      </div>
      <p class="room-equipment" v-if="room.equipment">🔧 {{ room.equipment }}</p>
    </div>

    <div class="room-footer">
      <slot>
        <router-link
          v-if="room.status === 'available'"
          :to="`/rooms/${room.id}/book`"
          class="btn btn-primary btn-sm"
          style="flex:1;justify-content:center;"
        >
          📅 จองห้องนี้
        </router-link>
        <button v-else class="btn btn-secondary btn-sm" style="flex:1;" disabled>
          ไม่พร้อมใช้งาน
        </button>
      </slot>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ room: { type: Object, required: true } })

const statusClass = computed(() => ({
  'badge-success': props.room.status === 'available',
  'badge-warning': props.room.status === 'maintenance',
  'badge-gray':    props.room.status === 'inactive'
}))

const statusLabel = computed(() => ({
  available:   '✅ พร้อมใช้งาน',
  maintenance: '🔧 ซ่อมบำรุง',
  inactive:    '⛔ ปิดใช้งาน'
}[props.room.status] || props.room.status))

const roomEmoji = computed(() => {
  const cap = props.room.capacity
  if (cap <= 4)  return '🏠'
  if (cap <= 10) return '🏛️'
  return '🏟️'
})
</script>
