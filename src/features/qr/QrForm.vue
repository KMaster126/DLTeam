<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale.js'
import { qrLogoSources, qrStyles, qrTabs } from './qr.options.js'
import { FORMATS, SIZE_MAX, SIZE_MIN } from './qr.constants.js'

const props = defineProps({
  types: { type: Array, required: true },
  activeType: { type: String, default: '' },
  data: { type: String, default: '' },
  tab: { type: String, default: 'basic' },
  options: { type: Object, required: true },
})

const emit = defineEmits(['update:data', 'update:activeType', 'update:tab', 'update:options'])

const { t } = useI18n()
const { localePath } = useLocale()

const currentType = computed(() => props.types.find((item) => item.labelKey === props.activeType) || props.types[0])
const logoSource = ref('false')

function setOption(key, value) {
  emit('update:options', { ...props.options, [key]: value })
}

function selectType(type) {
  emit('update:activeType', type.labelKey)
  if (logoSource.value === 'logo_media') {
    setOption('logoImage', '/images/' + type.icon)
  }
}

function onLogoSourceChange() {
  if (logoSource.value === 'false') {
    setOption('logoImage', '')
  } else if (logoSource.value === 'logo_media') {
    setOption('logoImage', '/images/' + currentType.value.icon)
  } else {
    setOption('logoImage', '')
  }
}

function onFileChange(event) {
  const file = event.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (loadEvent) => {
    setOption('logoImage', loadEvent.target.result)
  }
  reader.readAsDataURL(file)
}

function onSizeInput(event) {
  const value = Number(event.target.value)
  if (!Number.isFinite(value) || value <= 0) return
  setOption('size', Math.min(SIZE_MAX, Math.max(SIZE_MIN, value)))
}
</script>

<template>
  <div class="w-full bg-white border border-gray-200 rounded-lg shadow-sm dark:bg-gray-800 dark:border-gray-700">
    <ul class="text-sm font-medium text-center text-gray-500 divide-x divide-gray-200 rounded-lg sm:flex dark:divide-gray-600 dark:text-gray-400 rtl:divide-x-reverse" role="tablist">
      <li v-for="item in qrTabs" :key="item.id" class="w-full">
        <button
          :id="item.id + '-tab'"
          type="button"
          role="tab"
          :aria-controls="item.panelId"
          :aria-selected="tab === item.id"
          :class="item.stepClass"
          class="inline-block w-full p-4 rounded-ss-lg bg-gray-50 hover:bg-gray-100 focus:outline-none dark:bg-gray-700 dark:hover:bg-gray-600"
          @click="emit('update:tab', item.id)"
        >
          {{ t(item.labelKey) }}
        </button>
      </li>
    </ul>

    <div class="border-t border-gray-200 dark:border-gray-600">
      <div v-show="tab === 'basic'" id="coban" role="tabpanel" aria-labelledby="basic-tab" class="p-4 bg-white rounded-lg md:p-8 dark:bg-gray-800">
        <div class="step_coban_3 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <div
            v-for="type in types"
            :key="type.labelKey"
            class="data-card card-bg p-4 rounded-xl border-2 border-gray-200 text-sm font-medium text-gray-700 text-center dark:text-gray-300 hover:bg-indigo-600 hover:text-white"
            :class="activeType === type.labelKey ? 'active-card' : 'noactive-card'"
            @click="selectType(type)"
          >
            <div class="flex text-4xl mb-2 items-center justify-center">
              <img loading="lazy" class="w-15 h-15 rounded-full" :src="'/images/' + type.icon" :alt="t(type.labelKey)" />
            </div>
            {{ t(type.labelKey) }}
          </div>
        </div>

        <div class="block">
          <div>
            <label for="qr-data" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">{{ t(activeType) }}</label>
            <input
              id="qr-data"
              :type="currentType.type[0]"
              :value="data"
              :placeholder="t(currentType.placeholderKey)"
              class="step_coban_4 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
              @input="emit('update:data', $event.target.value)"
            />
            <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {{ t('qr.privacy') }}<RouterLink :to="localePath('/dieukhoan')" class="font-medium text-[var(--dt-color-primary)] hover:underline dark:text-blue-500">{{ t('nav.terms') }}</RouterLink>.
            </p>
          </div>
        </div>
      </div>

      <div v-show="tab === 'advanced'" id="nangcao" role="tabpanel" aria-labelledby="advanced-tab" class="p-4 bg-white rounded-lg md:p-8 dark:bg-gray-800">
        <h2 class="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 md:mb-6">{{ t('qr.advanced.heading') }}</h2>

        <div class="space-y-4">
          <details class="collapse collapse-arrow border border-base-300 bg-base-100" open>
            <summary class="collapse-title font-semibold">{{ t('qr.advanced.pc.title') }}</summary>
            <div class="collapse-content text-sm">
              <p class="mb-2 text-gray-600">{{ t('qr.advanced.pc.p1') }}</p>
              <p class="mb-2 text-gray-600">{{ t('qr.advanced.pc.p2') }}</p>
              <select
                id="qr_style"
                :value="options.style"
                class="step_nangcao_1 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full px-3 py-2.5"
                @change="setOption('style', $event.target.value)"
              >
                <option v-for="style in qrStyles" :key="style.id" :value="style.id">{{ t(style.labelKey) }}</option>
              </select>
            </div>
          </details>

          <details class="collapse collapse-arrow border border-base-300 bg-base-100">
            <summary class="collapse-title font-semibold">{{ t('qr.advanced.style.title') }}</summary>
            <div class="collapse-content text-sm">
              <p class="mb-2 text-gray-600">{{ t('qr.advanced.style.p1') }}</p>
              <p class="mb-2 text-gray-600 font-medium">{{ t('qr.colors.label') }}</p>
              <div class="step_nangcao_2 grid md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label for="qr_color" class="text-xs text-gray-600 dark:text-gray-400 font-medium mb-2 block">{{ t('qr.advanced.style.p2') }}</label>
                  <input
                    id="qr_color"
                    type="color"
                    :value="options.color"
                    class="w-full h-12 border-2 border-gray-200 dark:border-gray-600 rounded-xl cursor-pointer"
                    @input="setOption('color', $event.target.value)"
                  />
                </div>
                <div>
                  <label for="bg_color" class="text-xs text-gray-600 dark:text-gray-400 font-medium mb-2 block">{{ t('qr.colors.bg') }}</label>
                  <input
                    id="bg_color"
                    type="color"
                    :value="options.bg"
                    class="w-full h-12 border-2 border-gray-200 dark:border-gray-600 rounded-xl cursor-pointer"
                    @input="setOption('bg', $event.target.value)"
                  />
                </div>
                <p class="text-xs text-gray-500 dark:text-gray-400 mt-2">⚠️ {{ t('qr.advanced.style.p4') }}</p>
              </div>
            </div>
          </details>

          <details class="collapse collapse-arrow border border-base-300 bg-base-100">
            <summary class="collapse-title font-semibold">{{ t('qr.advanced.logo.title') }}</summary>
            <div class="collapse-content text-sm">
              <p class="mb-2 text-gray-600">{{ t('qr.advanced.logo.p1') }}</p>
              <p class="mb-2 text-gray-600">{{ t('qr.advanced.logo.p2') }}</p>
              <div class="step_nangcao_3 space-y-3 mt-3">
                <label
                  v-for="source in qrLogoSources"
                  :key="source.value"
                  class="flex items-center p-3 rounded-lg border-2 border-gray-200 dark:border-gray-600 cursor-pointer hover:border-indigo-500 transition-all"
                >
                  <input
                    v-model="logoSource"
                    type="radio"
                    name="logo_source"
                    :value="source.value"
                    class="mr-3 w-4 h-4 text-indigo-600"
                    @change="onLogoSourceChange"
                  />
                  <span class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ t(source.labelKey) }}</span>
                </label>

                <input
                  v-if="logoSource === 'true'"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  class="w-full px-4 py-3 border-2 input-bg rounded-xl transition-all"
                  @change="onFileChange"
                />
                <p class="text-xs text-gray-500 dark:text-gray-400 mt-2">⚠️ {{ t('qr.advanced.logo.p11') }}</p>
              </div>
            </div>
          </details>

          <details class="collapse collapse-arrow border border-base-300 bg-base-100">
            <summary class="collapse-title font-semibold">{{ t('qr.advanced.size.title') }}</summary>
            <div class="collapse-content text-sm">
              <p class="mb-2 text-gray-600">{{ t('qr.advanced.size.p1') }}</p>
              <div class="step_nangcao_4 space-y-3">
                <label for="qr_size" class="block mb-2.5 text-sm font-medium text-gray-900">{{ t('qr.size.label') }}</label>
                <input
                  id="qr_size"
                  type="number"
                  :min="SIZE_MIN"
                  :max="SIZE_MAX"
                  :value="options.size"
                  :placeholder="t('qr.size.placeholder')"
                  class="bg-gray-50 border border-gray-300 rounded-md text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full px-2.5 py-2 shadow-xs placeholder:text-gray-600"
                  required
                  @input="onSizeInput"
                />
              </div>
              <p class="text-xs text-gray-500 dark:text-gray-400 mt-2">⚠️ {{ t('qr.advanced.size.p2') }}</p>
            </div>
          </details>

          <details class="collapse collapse-arrow border border-base-300 bg-base-100">
            <summary class="collapse-title font-semibold">{{ t('qr.advanced.format.title') }}</summary>
            <div class="collapse-content text-sm">
              <p class="mb-2 text-gray-600">{{ t('qr.advanced.format.p1') }}</p>
              <div class="space-y-3">
                <div class="flex items-center gap-3">
                  <label for="qr_format" class="block mb-2.5 text-sm font-medium text-gray-900">{{ t('qr.format.label') }}</label>
                  <select
                    id="qr_format"
                    :value="options.format"
                    class="step_nangcao_5 block w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-md text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-xs placeholder:text-gray-600"
                    @change="setOption('format', $event.target.value)"
                  >
                    <option v-for="format in FORMATS" :key="format" :value="format">{{ format.toUpperCase() }}</option>
                  </select>
                </div>
              </div>
            </div>
          </details>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="css">
.active-card {
  border-color: rgb(42, 21, 199);
}
.noactive-card {
  border-color: none;
}
</style>
