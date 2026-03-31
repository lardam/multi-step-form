<script setup lang="ts">
import { useFormStore } from '@/stores/form'

const store = useFormStore()

const STEP_LABELS = ['Datos personales', 'Fecha y hora', 'Diseño', 'Confirmación']
</script>

<template>
  <nav aria-label="Pasos del formulario" class="flex items-center justify-between mb-8">
    <template v-for="(label, index) in STEP_LABELS" :key="index">
      <button
        type="button"
        class="flex flex-col items-center gap-1"
        :aria-current="store.currentStep === index + 1 ? 'step' : undefined"
        @click="store.goToStep((index + 1) as 1 | 2 | 3 | 4)"
      >
        <span
          class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors"
          :class="{
            'bg-black text-white': store.currentStep === index + 1,
            'bg-green-500 text-white': store.currentStep > index + 1,
            'bg-gray-200 text-gray-500': store.currentStep < index + 1,
          }"
        >
          {{ index + 1 }}
        </span>
        <span class="text-xs text-gray-600 hidden sm:block">{{ label }}</span>
      </button>

      <div
        v-if="index < STEP_LABELS.length - 1"
        class="flex-1 h-px mx-2 transition-colors"
        :class="store.currentStep > index + 1 ? 'bg-green-500' : 'bg-gray-200'"
      />
    </template>
  </nav>
</template>
