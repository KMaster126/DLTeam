<script setup>
import { ref } from 'vue'
import { nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import QRCodeVue3 from 'qrcode-vue3'
import { DEFAULT_BG, DEFAULT_COLOR, DOWNLOAD_NAME, SIZE_DEFAULT } from './qr.constants.js'

defineProps({
  value: { type: String, default: '' },
  revision: { type: Number, default: 0 },
  dots: { type: Object, default: () => ({ type: 'square', color: DEFAULT_COLOR }) },
  bg: { type: Object, default: () => ({ color: DEFAULT_BG }) },
  image: { type: [String, Boolean], default: '' },
  size: { type: Number, default: SIZE_DEFAULT },
  format: { type: String, default: 'png' },
  downloadName: { type: String, default: DOWNLOAD_NAME },
})

const { t } = useI18n()
const qrRef = ref(null)

async function download() {
  await nextTick()
  const btn = qrRef.value?.$el?.querySelector('.hidden-download-btn')
  if (!btn) {
    alert(t('qr.downloadError'))
    return
  }
  btn.click()
}
</script>

<template>
  <div class="mt-6">
    <h2 class="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 md:mb-6">{{ t('qr.preview.heading') }}</h2>

    <div class="card-bg rounded-xl p-4 md:p-6 border border-gray-200 mb-6">
      <div id="qrcode" class="step_coban_5 step_nangcao_6 flex justify-center p-6 bg-white rounded-xl border-2 border-gray-300 dark:border-gray-500 min-h-[340px] items-center">
        <p v-if="value === ''" class="text-gray-400">{{ t('qr.empty') }}</p>
        <div v-else>
          <QRCodeVue3
            ref="qrRef"
            :value="value"
            :key="revision"
            :width="size"
            :height="size"
            :dotsOptions="dots"
            :backgroundOptions="bg"
            :image="image || false"
            :download="true"
            downloadButton="hidden-download-btn"
            :fileExt="format"
            :downloadOptions="{ name: downloadName, extension: format }"
          />
        </div>
      </div>
    </div>

    <div class="card-bg rounded-xl p-4 md:p-6 border border-gray-200">
      <p class="text-sm font-semibold text-gray-700 dark:text-gray-300 text-center mb-4">{{ t('qr.preview.ready') }}</p>
      <div class="flex justify-center items-center">
        <button
          type="button"
          class="step_coban_6 step_nangcao_7 w-max p-20 bg-gradient-to-r bg-[var(--dt-color-primary-hover)] hover:bg-blue-900S text-white font-bold py-4 px-4 rounded-xl transition-all transform hover:scale-105 shadow-lg flex flex-col items-center gap-2"
          @click="download"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
          <span>{{ t('qr.download') }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style lang="css">
.hidden-download-btn {
  display: none !important;
}
</style>
