import { z } from 'zod'

export const BODY_PARTS = [
  'Antebrazo',
  'Brazo',
  'Hombro',
  'Pecho',
  'Espalda',
  'Costillas',
  'Abdomen',
  'Pierna',
  'Pantorrilla',
  'Tobillo',
  'Pie',
  'Cuello',
  'Mano',
  'Dedo',
  'Nuca',
] as const

export const TATTOO_SIZES = ['small', 'medium', 'large'] as const

export const TIME_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
] as const

export const ARTISTS = [{ id: 'artist-1', name: 'Nombre Apellido' }] as const

export const Step1Schema = z.object({
  name: z
    .string()
    .min(1, 'El nombre es requerido')
    .min(3, 'El nombre debe tener al menos 3 caracteres')
    .max(80, 'El nombre no puede superar 80 caracteres'),

  phone: z
    .string()
    .min(1, 'El teléfono es requerido')
    .regex(/^\+?[\d\s\-().]{7,20}$/, 'Ingresá un número de teléfono válido'),

  mail: z.string().min(1, 'El e-mail es requerido').email('Ingresá un e-mail válido'),

  age: z
    .number({ error: 'La edad debe ser un número' })
    .int('La edad debe ser un número entero')
    .min(18, 'Debes tener al menos 18 años')
    .max(99, 'La edad no puede superar 99 años'),

  gender: z.string().max(40, 'Máximo 40 caracteres').optional(),
})

export type Step1Data = z.infer<typeof Step1Schema>

// ─── Step 2: Date & time ──────────────────────────────────────────────────────

export const Step2Schema = z.object({
  date: z
    .string()
    .min(1, 'La fecha es requerida')
    .refine((val) => {
      const chosen = new Date(val + 'T00:00:00')
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return chosen > today
    }, 'La fecha debe ser futura'),

  timeSlot: z.enum(TIME_SLOTS, {
    errorMap: () => ({ message: 'Seleccioná un horario' }),
  }),

  artistId: z.string().min(1, 'Seleccioná un profesional'),
})

export type Step2Data = z.infer<typeof Step2Schema>

export const Step3Schema = z.object({
  pinterestUrl: z
    .string()
    .optional()
    .refine(
      (val) => !val || z.string().url().safeParse(val).success,
      'Ingresá una URL válida (ej: https://pinterest.com/...)',
    ),

  bodyPart: z.enum(BODY_PARTS, {
    errorMap: () => ({ message: 'Seleccioná una parte del cuerpo' }),
  }),

  description: z.string().max(300, 'La descripción no puede superar 300 caracteres').optional(),

  size: z.enum(TATTOO_SIZES, {
    errorMap: () => ({ message: 'Seleccioná un tamaño' }),
  }),
})

export type Step3Data = z.infer<typeof Step3Schema>

export const Step4Schema = z.object({
  agreedToTerms: z.literal(true, {
    errorMap: () => ({ message: 'Debés aceptar los términos para continuar' }),
  }),
})

export type Step4Data = z.infer<typeof Step4Schema>

export const FullBookingSchema = Step1Schema.merge(Step2Schema)
  .merge(Step3Schema)
  .merge(Step4Schema)

export type FullBookingData = z.infer<typeof FullBookingSchema>
