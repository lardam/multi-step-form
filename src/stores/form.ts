import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { ZodError } from 'zod'
import {
  Step1Schema,
  Step2Schema,
  Step3Schema,
  Step4Schema,
  FullBookingSchema,
  type Step1Data,
  type Step2Data,
  type Step3Data,
  type Step4Data,
} from '@/schemas/booking'

// ─── Types ─────────────────────────────────────────────────────────────────────

export type StepErrors = Partial<Record<string, string>>

type AllErrors = {
  1: StepErrors
  2: StepErrors
  3: StepErrors
  4: StepErrors
}

// ─── Default values ────────────────────────────────────────────────────────────

const defaultStep1 = (): Step1Data => ({ name: '', phone: '', mail: '', age: 18, gender: '' })

const defaultStep2 = (): Step2Data => ({
  date: '',
  timeSlot: '' as Step2Data['timeSlot'],
  artistId: '',
})

const defaultStep3 = (): Step3Data => ({
  pinterestUrl: '',
  bodyPart: '' as Step3Data['bodyPart'],
  description: '',
  size: '' as Step3Data['size'],
})

const defaultStep4 = (): Step4Data => ({
  agreedToTerms: false as unknown as true,
})

// ─── Store ─────────────────────────────────────────────────────────────────────

export const useFormStore = defineStore('form', () => {
  const step1 = ref<Step1Data>(defaultStep1())
  const step2 = ref<Step2Data>(defaultStep2())
  const step3 = ref<Step3Data>(defaultStep3())
  const step4 = ref<Step4Data>(defaultStep4())

  const currentStep = ref<1 | 2 | 3 | 4>(1)
  const TOTAL_STEPS = 4

  const errors = ref<AllErrors>({ 1: {}, 2: {}, 3: {}, 4: {} })

  const isSubmitting = ref(false)
  const submitSuccess = ref(false)

  // ─── Helpers ──────────────────────────────────────────────────────────────────

  function zodErrorsToRecord(error: ZodError): StepErrors {
    const result: StepErrors = {}
    for (const issue of error.issues) {
      const key = issue.path[0]
      if (key !== undefined && typeof key === 'string' && !result[key]) {
        result[key] = issue.message
      }
    }
    return result
  }

  function validateStep(step: 1 | 2 | 3 | 4): boolean {
    const schemas = { 1: Step1Schema, 2: Step2Schema, 3: Step3Schema, 4: Step4Schema }
    const data = { 1: step1.value, 2: step2.value, 3: step3.value, 4: step4.value }
    const result = schemas[step].safeParse(data[step])
    if (result.success) {
      errors.value[step] = {}
      return true
    }
    errors.value[step] = zodErrorsToRecord(result.error)
    return false
  }

  function validateField(step: 1 | 2 | 3 | 4, field: string): void {
    const schemas = { 1: Step1Schema, 2: Step2Schema, 3: Step3Schema, 4: Step4Schema }
    const data = { 1: step1.value, 2: step2.value, 3: step3.value, 4: step4.value }
    const result = schemas[step].safeParse(data[step])
    if (result.success) {
      delete errors.value[step][field]
    } else {
      const fieldErrors = zodErrorsToRecord(result.error)
      if (fieldErrors[field]) {
        errors.value[step][field] = fieldErrors[field]
      } else {
        delete errors.value[step][field]
      }
    }
  }

  // ─── Computed ─────────────────────────────────────────────────────────────────

  const canProceed = computed(() => {
    const schemas = { 1: Step1Schema, 2: Step2Schema, 3: Step3Schema, 4: Step4Schema }
    const data = { 1: step1.value, 2: step2.value, 3: step3.value, 4: step4.value }
    return schemas[currentStep.value].safeParse(data[currentStep.value]).success
  })

  const isLastStep = computed(() => currentStep.value === TOTAL_STEPS)

  // ─── Navigation ───────────────────────────────────────────────────────────────

  function goNext(): boolean {
    const valid = validateStep(currentStep.value)
    if (!valid) return false
    if (currentStep.value < TOTAL_STEPS) {
      currentStep.value = (currentStep.value + 1) as 1 | 2 | 3 | 4
    }
    return true
  }

  function goBack(): void {
    if (currentStep.value > 1) {
      currentStep.value = (currentStep.value - 1) as 1 | 2 | 3 | 4
    }
  }

  function goToStep(step: 1 | 2 | 3 | 4): void {
    if (step < currentStep.value) currentStep.value = step
  }

  // ─── Submit ───────────────────────────────────────────────────────────────────

  async function handleData(): Promise<void> {
    const fullData = {
      ...step1.value,
      ...step2.value,
      ...step3.value,
      ...step4.value,
    }
    const parsed = FullBookingSchema.safeParse(fullData)
    if (!parsed.success) {
      console.error('Form submission blocked:', parsed.error.issues)
      return
    }
    isSubmitting.value = true
    try {
      const response = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      })
      if (!response.ok) {
        let message = 'Error desconocido'
        try {
          const body = await response.json()
          message = body.error ?? message
        } catch {
          // body vacío o no es JSON
        }
        throw new Error(message)
      }
      submitSuccess.value = true
    } catch (err) {
      console.error('Submission error:', err)
    } finally {
      isSubmitting.value = false
    }
  }

  return {
    step1,
    step2,
    step3,
    step4,
    currentStep,
    errors,
    isSubmitting,
    submitSuccess,
    canProceed,
    isLastStep,
    validateField,
    goNext,
    goBack,
    goToStep,
    handleData,
  }
})
