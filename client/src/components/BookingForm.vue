<template>
  <div class="card">
    <div class="card-header">
      <h3 class="card-title">📅 รายละเอียดการจอง</h3>
    </div>
    <div class="card-body">
      <div v-if="error" class="alert alert-error">⚠️ {{ error }}</div>
      <div v-if="success" class="alert alert-success">✅ {{ success }}</div>

      <div class="form-group">
        <label class="form-label">ชื่อการประชุม <span>*</span></label>
        <input v-model="form.title" class="form-control" :class="{ error: errors.title }"
          placeholder="เช่น ประชุมวางแผนไตรมาส 4" @input="errors.title = ''" />
        <p v-if="errors.title" class="form-error">⚠️ {{ errors.title }}</p>
      </div>

      <div class="form-group">
        <label class="form-label">รายละเอียด</label>
        <textarea v-model="form.description" class="form-control"
          placeholder="วาระการประชุม ผู้เข้าร่วม หมายเหตุ..." rows="3" />
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">วันที่ <span>*</span></label>
          <input v-model="form.date" type="date" class="form-control" :class="{ error: errors.date }"
            :min="today" @change="errors.date = ''" />
          <p v-if="errors.date" class="form-error">⚠️ {{ errors.date }}</p>
        </div>
        <div class="form-group" style="display:flex;flex-direction:column;">
          <label class="form-label">ระยะเวลา</label>
          <div style="display:flex;gap:.5rem;flex:1;align-items:flex-end;">
            <select v-model="form.duration" class="form-control" @change="computeEndTime">
              <option value="30">30 นาที</option>
              <option value="60">1 ชั่วโมง</option>
              <option value="90">1.5 ชั่วโมง</option>
              <option value="120">2 ชั่วโมง</option>
              <option value="180">3 ชั่วโมง</option>
              <option value="240">4 ชั่วโมง</option>
              <option value="custom">กำหนดเอง</option>
            </select>
          </div>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">เวลาเริ่ม <span>*</span></label>
          <input v-model="form.start_time" type="time" class="form-control" :class="{ error: errors.start_time }"
            @change="() => { computeEndTime(); errors.start_time = ''; }" />
          <p v-if="errors.start_time" class="form-error">⚠️ {{ errors.start_time }}</p>
        </div>
        <div class="form-group">
          <label class="form-label">เวลาสิ้นสุด <span>*</span></label>
          <input v-model="form.end_time" type="time" class="form-control" :class="{ error: errors.end_time }"
            @change="errors.end_time = ''" />
          <p v-if="errors.end_time" class="form-error">⚠️ {{ errors.end_time }}</p>
        </div>
      </div>

      <button class="btn btn-primary btn-block btn-lg" :disabled="loading" @click="submit">
        <span v-if="loading" class="spinner" style="width:18px;height:18px;border-width:2px;" />
        <span v-else>📅 ยืนยันการจอง</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

const props = defineProps({ roomId: { type: [String, Number], required: true } })
const emit = defineEmits(['submit'])
const today = new Date().toISOString().split('T')[0]

const form = reactive({ title: '', description: '', date: today, start_time: '09:00', end_time: '10:00', duration: '60' })
const errors  = reactive({})
const error   = ref('')
const success = ref('')
const loading = ref(false)

const computeEndTime = () => {
  if (form.duration === 'custom' || !form.start_time) return
  const [h, m] = form.start_time.split(':').map(Number)
  const totalMins = h * 60 + m + parseInt(form.duration)
  const eh = Math.floor(totalMins / 60) % 24
  const em = totalMins % 60
  form.end_time = `${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')}`
}

const validate = () => {
  let valid = true
  Object.keys(errors).forEach(k => { errors[k] = '' })
  if (!form.title.trim()) { errors.title = 'กรุณากรอกชื่อการประชุม'; valid = false }
  if (!form.date)         { errors.date  = 'กรุณาเลือกวันที่'; valid = false }
  if (!form.start_time)   { errors.start_time = 'กรุณาเลือกเวลาเริ่ม'; valid = false }
  if (!form.end_time)     { errors.end_time   = 'กรุณาเลือกเวลาสิ้นสุด'; valid = false }
  if (form.start_time && form.end_time && form.start_time >= form.end_time) {
    errors.end_time = 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่ม'
    valid = false
  }
  return valid
}

const submit = () => {
  error.value = ''
  success.value = ''
  if (!validate()) return
  emit('submit', {
    room_id: props.roomId,
    title: form.title.trim(),
    description: form.description.trim(),
    date: form.date,
    start_time: form.start_time,
    end_time: form.end_time
  }, {
    setLoading: v => { loading.value = v },
    setError:   v => { error.value = v },
    setSuccess: v => { success.value = v },
    reset: () => { form.title = ''; form.description = '' }
  })
}
</script>
