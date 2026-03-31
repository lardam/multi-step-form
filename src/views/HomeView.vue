<script setup lang="ts">
import { useFormStore } from '@/stores/form'
import { BODY_PARTS, TATTOO_SIZES, TIME_SLOTS, ARTISTS } from '@/schemas/booking'
import MonthlyCalendar from '@/components/MonthlyCalendar.vue'
import StepIndicator from '@/components/StepIndicator.vue'
import FormField from '@/components/FormField.vue'

const store = useFormStore()
</script>

<template>
  <main class="max-w-2xl mx-auto px-4 py-8">
    <section class="mb-8">
      <h1 class="text-3xl font-bold">
        Reservá tu turno hoy con
        <span class="underline decoration-red-500">Nombre Apellido</span>
      </h1>
    </section>

    <StepIndicator />

    <section>
      <!-- ── Step 1: Datos personales ───────────────────────────────────── -->
      <form
        v-if="store.currentStep === 1"
        id="step-1"
        novalidate
        class="flex flex-col gap-4"
        @submit.prevent="store.goNext()"
      >
        <FormField label="Nombre completo" required :error="store.errors[1].name">
          <input
            v-model="store.step1.name"
            type="text"
            autocomplete="name"
            class="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black"
            :class="{ 'border-red-500': store.errors[1].name }"
            @blur="store.validateField(1, 'name')"
          />
        </FormField>

        <FormField label="Teléfono" required :error="store.errors[1].phone">
          <input
            v-model="store.step1.phone"
            type="tel"
            autocomplete="tel"
            class="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black"
            :class="{ 'border-red-500': store.errors[1].phone }"
            @blur="store.validateField(1, 'phone')"
          />
        </FormField>

        <FormField label="E-mail" required :error="store.errors[1].mail">
          <input
            v-model="store.step1.mail"
            type="email"
            autocomplete="email"
            class="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black"
            :class="{ 'border-red-500': store.errors[1].mail }"
            @blur="store.validateField(1, 'mail')"
          />
        </FormField>

        <FormField label="Edad" required :error="store.errors[1].age">
          <input
            v-model.number="store.step1.age"
            type="number"
            min="18"
            max="99"
            class="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black"
            :class="{ 'border-red-500': store.errors[1].age }"
            @blur="store.validateField(1, 'age')"
          />
        </FormField>

        <FormField label="Género" :error="store.errors[1].gender" hint="Opcional">
          <input
            v-model="store.step1.gender"
            type="text"
            class="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black"
            @blur="store.validateField(1, 'gender')"
          />
        </FormField>
      </form>

      <!-- ── Step 2: Fecha y hora ───────────────────────────────────────── -->
      <form
        v-else-if="store.currentStep === 2"
        id="step-2"
        novalidate
        class="flex flex-col gap-4"
        @submit.prevent="store.goNext()"
      >
        <FormField label="Profesional" required :error="store.errors[2].artistId">
          <select
            v-model="store.step2.artistId"
            class="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black"
            :class="{ 'border-red-500': store.errors[2].artistId }"
            @blur="store.validateField(2, 'artistId')"
          >
            <option value="" disabled>Seleccioná un profesional</option>
            <option v-for="artist in ARTISTS" :key="artist.id" :value="artist.id">
              {{ artist.name }}
            </option>
          </select>
        </FormField>

        <FormField label="Fecha" required :error="store.errors[2].date">
          <MonthlyCalendar
            :selected-date="store.step2.date"
            @update:date="
              (d: string) => {
                store.step2.date = d
                store.validateField(2, 'date')
              }
            "
          />
        </FormField>

        <FormField label="Horario" required :error="store.errors[2].timeSlot">
          <div class="grid grid-cols-3 gap-2 sm:grid-cols-5">
            <button
              v-for="slot in TIME_SLOTS"
              :key="slot"
              type="button"
              class="border rounded px-2 py-2 text-sm transition-colors"
              :class="{
                'bg-black text-white border-black': store.step2.timeSlot === slot,
                'hover:bg-gray-50': store.step2.timeSlot !== slot,
                'border-red-500': store.errors[2].timeSlot && store.step2.timeSlot !== slot,
              }"
              @click="
                () => {
                  store.step2.timeSlot = slot
                  store.validateField(2, 'timeSlot')
                }
              "
            >
              {{ slot }}
            </button>
          </div>
        </FormField>
      </form>

      <!-- ── Step 3: Diseño ─────────────────────────────────────────────── -->
      <form
        v-else-if="store.currentStep === 3"
        id="step-3"
        novalidate
        class="flex flex-col gap-4"
        @submit.prevent="store.goNext()"
      >
        <FormField
          label="Link de referencia (Pinterest)"
          :error="store.errors[3].pinterestUrl"
          hint="Opcional — pegá la URL de tu tablero de ideas"
        >
          <input
            v-model="store.step3.pinterestUrl"
            type="url"
            placeholder="https://pinterest.com/..."
            class="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black"
            :class="{ 'border-red-500': store.errors[3].pinterestUrl }"
            @blur="store.validateField(3, 'pinterestUrl')"
          />
        </FormField>

        <FormField label="Parte del cuerpo" required :error="store.errors[3].bodyPart">
          <select
            v-model="store.step3.bodyPart"
            class="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black"
            :class="{ 'border-red-500': store.errors[3].bodyPart }"
            @blur="store.validateField(3, 'bodyPart')"
          >
            <option value="" disabled>Seleccioná una opción</option>
            <option v-for="part in BODY_PARTS" :key="part" :value="part">
              {{ part }}
            </option>
          </select>
        </FormField>

        <FormField label="Tamaño del tatuaje" required :error="store.errors[3].size">
          <div class="flex gap-3">
            <label
              v-for="s in TATTOO_SIZES"
              :key="s"
              class="flex items-center gap-2 cursor-pointer border rounded px-4 py-2 transition-colors"
              :class="{ 'bg-black text-white border-black': store.step3.size === s }"
            >
              <input
                v-model="store.step3.size"
                type="radio"
                :value="s"
                class="sr-only"
                @change="store.validateField(3, 'size')"
              />
              {{ s === 'small' ? 'Pequeño' : s === 'medium' ? 'Mediano' : 'Grande' }}
            </label>
          </div>
        </FormField>

        <FormField
          label="Descripción"
          :error="store.errors[3].description"
          hint="Opcional — contanos más sobre tu idea (máx. 300 caracteres)"
        >
          <textarea
            v-model="store.step3.description"
            maxlength="300"
            rows="4"
            class="border rounded px-3 py-2 w-full resize-none focus:outline-none focus:ring-2 focus:ring-black"
            :class="{ 'border-red-500': store.errors[3].description }"
            @blur="store.validateField(3, 'description')"
          />
          <p class="text-xs text-gray-400 text-right">
            {{ (store.step3.description ?? '').length }}/300
          </p>
        </FormField>
      </form>

      <!-- ── Step 4: Confirmación ───────────────────────────────────────── -->
      <div v-else-if="store.currentStep === 4" class="flex flex-col gap-6">
        <!-- Éxito post-envío -->
        <div v-if="store.submitSuccess" class="border rounded p-6 bg-green-50 text-center">
          <p class="text-lg font-semibold text-green-700 mb-1">¡Reserva enviada!</p>
          <p class="text-sm text-green-600">
            Revisá tu casilla, te enviamos un correo de confirmación.
          </p>
        </div>

        <template v-else>
          <!-- Resumen de datos -->
          <div class="border rounded p-4 bg-gray-50 space-y-2 text-sm">
            <p><strong>Nombre:</strong> {{ store.step1.name }}</p>
            <p><strong>Teléfono:</strong> {{ store.step1.phone }}</p>
            <p><strong>E-mail:</strong> {{ store.step1.mail }}</p>
            <p><strong>Edad:</strong> {{ store.step1.age }}</p>
            <p v-if="store.step1.gender"><strong>Género:</strong> {{ store.step1.gender }}</p>
            <hr />
            <p><strong>Fecha:</strong> {{ store.step2.date }}</p>
            <p><strong>Horario:</strong> {{ store.step2.timeSlot }}</p>
            <p>
              <strong>Profesional:</strong>
              {{ ARTISTS.find((a) => a.id === store.step2.artistId)?.name ?? store.step2.artistId }}
            </p>
            <hr />
            <p><strong>Parte del cuerpo:</strong> {{ store.step3.bodyPart }}</p>
            <p>
              <strong>Tamaño:</strong>
              {{
                store.step3.size === 'small'
                  ? 'Pequeño'
                  : store.step3.size === 'medium'
                    ? 'Mediano'
                    : 'Grande'
              }}
            </p>
            <p v-if="store.step3.pinterestUrl">
              <strong>Referencia:</strong>
              <a
                :href="store.step3.pinterestUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="text-blue-600 underline ml-1"
              >
                Ver tablero
              </a>
            </p>
            <p v-if="store.step3.description">
              <strong>Descripción:</strong> {{ store.step3.description }}
            </p>
          </div>

          <!-- Términos y condiciones -->
          <FormField label="" :error="store.errors[4].agreedToTerms">
            <label class="flex items-start gap-3 cursor-pointer">
              <input
                v-model="store.step4.agreedToTerms"
                type="checkbox"
                class="mt-0.5 h-4 w-4"
                @change="store.validateField(4, 'agreedToTerms')"
              />
              <span class="text-sm text-gray-700">
                Acepto los términos y condiciones del servicio y entiendo que este turno es
                provisional hasta ser confirmado por el estudio.
              </span>
            </label>
          </FormField>
        </template>
      </div>
    </section>

    <!-- ── Navegación ─────────────────────────────────────────────────────── -->
    <div v-if="!store.submitSuccess" class="flex justify-between mt-8">
      <button
        v-if="store.currentStep > 1"
        type="button"
        class="px-6 py-2 border rounded font-medium hover:bg-gray-50 transition-colors"
        @click="store.goBack()"
      >
        Volver
      </button>
      <div v-else />

      <button
        type="button"
        class="px-6 py-2 rounded font-medium transition-colors"
        :class="
          store.canProceed
            ? 'bg-black text-white hover:bg-gray-800'
            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        "
        :disabled="!store.canProceed || store.isSubmitting"
        @click="store.isLastStep ? store.handleData() : store.goNext()"
      >
        <span v-if="store.isSubmitting">Enviando...</span>
        <span v-else-if="store.isLastStep">Confirmar reserva</span>
        <span v-else>Continuar</span>
      </button>
    </div>
  </main>
</template>
