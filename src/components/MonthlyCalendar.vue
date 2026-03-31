<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{ selectedDate: string }>()
const emit = defineEmits<{ 'update:date': [date: string] }>()

const today = new Date()
const viewYear = ref(today.getFullYear())
const viewMonth = ref(today.getMonth())

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]
const DAY_NAMES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

const calendarDays = computed(() => {
  const firstDay = new Date(viewYear.value, viewMonth.value, 1).getDay()
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate()
  const blanks = Array<null>(firstDay).fill(null)
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  return [...blanks, ...days]
})

function isPast(day: number): boolean {
  const d = new Date(viewYear.value, viewMonth.value, day)
  const t = new Date()
  t.setHours(0, 0, 0, 0)
  return d <= t
}

function toISO(day: number): string {
  const m = String(viewMonth.value + 1).padStart(2, '0')
  const d = String(day).padStart(2, '0')
  return `${viewYear.value}-${m}-${d}`
}

function selectDay(day: number | null) {
  if (!day || isPast(day)) return
  emit('update:date', toISO(day))
}

function prevMonth() {
  if (viewMonth.value === 0) {
    viewMonth.value = 11
    viewYear.value--
  } else {
    viewMonth.value--
  }
}

function nextMonth() {
  if (viewMonth.value === 11) {
    viewMonth.value = 0
    viewYear.value++
  } else {
    viewMonth.value++
  }
}
</script>

<template>
  <div class="border rounded p-4 select-none">
    <div class="flex items-center justify-between mb-3">
      <button type="button" class="px-2 py-1 hover:bg-gray-100 rounded text-lg" @click="prevMonth">
        &#8249;
      </button>
      <span class="font-medium text-sm">{{ MONTH_NAMES[viewMonth] }} {{ viewYear }}</span>
      <button type="button" class="px-2 py-1 hover:bg-gray-100 rounded text-lg" @click="nextMonth">
        &#8250;
      </button>
    </div>

    <div class="grid grid-cols-7 gap-1 text-center text-xs text-gray-500 mb-1">
      <span v-for="d in DAY_NAMES" :key="d">{{ d }}</span>
    </div>

    <div class="grid grid-cols-7 gap-1 text-center text-sm">
      <div
        v-for="(day, idx) in calendarDays"
        :key="idx"
        class="h-8 w-8 flex items-center justify-center mx-auto rounded-full"
        :class="{
          'text-gray-300 cursor-default': !day || isPast(day),
          'cursor-pointer hover:bg-gray-100': day && !isPast(day),
          'bg-black text-white hover:bg-gray-800': day !== null && toISO(day) === props.selectedDate,
        }"
        @click="selectDay(day)"
      >
        {{ day ?? '' }}
      </div>
    </div>
  </div>
</template>
