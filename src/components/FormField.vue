<script setup lang="ts">
defineProps<{
  label: string
  required?: boolean
  error?: string
  hint?: string
}>()
</script>

<template>
  <div class="flex flex-col gap-1">
    <label class="text-sm font-medium text-gray-700">
      {{ label }}
      <sup v-if="required" class="text-red-500" aria-hidden="true">*</sup>
    </label>

    <slot />

    <p v-if="error" role="alert" aria-live="polite" class="text-sm text-red-600 mt-0.5">
      {{ error }}
    </p>
    <p v-else-if="hint" class="text-sm text-gray-500 mt-0.5">
      {{ hint }}
    </p>
  </div>
</template>
