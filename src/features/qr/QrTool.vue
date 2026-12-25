<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { VOnboardingWrapper } from 'v-onboarding'
import 'v-onboarding/dist/style.css'
import { qrStyles, qrTypes } from './qr.options.js'
import {
  DEFAULT_BG,
  DEFAULT_COLOR,
  DOWNLOAD_NAME,
  FORMATS,
  SIZE_DEFAULT,
  SIZE_MAX,
  SIZE_MIN,
} from './qr.constants.js'
import QrForm from './QrForm.vue'
import QrPreview from './QrPreview.vue'

const data = ref('')
const activeType = ref(qrTypes[0].labelKey)
const tab = ref('basic')
const options = reactive({
  style: 'square',
  color: DEFAULT_COLOR,
  bg: DEFAULT_BG,
  logoImage: '',
  size: SIZE_DEFAULT,
  format: FORMATS[0],
})
const revision = ref(0)

watch(options, () => revision.value++, { deep: true })
watch(data, () => revision.value++)

const qrDots = computed(() => ({ type: options.style, color: options.color }))
const qrBg = computed(() => ({ color: options.bg }))

function updateOptions(next) {
  Object.assign(options, next)
}

// Mọi nơi mount QrTool (kể cả unit test) đều đã cài router; vẫn kiểm route?.query cho an toàn.
const route = useRoute()
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i
const STYLE_IDS = new Set(qrStyles.map((style) => style.id))

function firstQueryValue(value) {
  return Array.isArray(value) ? value[0] : value
}

// Đọc query lúc mount để prefill (chỉ đọc, không ghi ngược URL).
function prefillFromQuery() {
  const query = route?.query
  if (!query) return

  const next = {}

  const style = firstQueryValue(query.style)
  if (typeof style === 'string' && STYLE_IDS.has(style)) next.style = style

  for (const key of ['color', 'bg']) {
    const value = firstQueryValue(query[key])
    if (typeof value === 'string' && HEX_COLOR_RE.test(value)) next[key] = value
  }

  const size = Number(firstQueryValue(query.size))
  if (Number.isFinite(size) && size > 0) {
    next.size = Math.min(SIZE_MAX, Math.max(SIZE_MIN, Math.round(size)))
  }

  const format = firstQueryValue(query.format)
  if (typeof format === 'string' && FORMATS.includes(format.toLowerCase())) {
    next.format = format.toLowerCase()
  }

  Object.assign(options, next)

  const queryData = firstQueryValue(query.data)
  if (typeof queryData === 'string' && queryData.length > 0) data.value = queryData
}

const { t } = useI18n()

const basicWrapper = ref(null)
const advancedWrapper = ref(null)

const tourOptions = computed(() => ({
  labels: {
    nextButton: t('qr.tour.labels.next'),
    previousButton: t('qr.tour.labels.prev'),
    finishButton: t('qr.tour.labels.finish'),
    skip: t('qr.tour.labels.skip'),
  },
}))

const basicSteps = computed(() =>
  [1, 2, 3, 4, 5, 6].map((step) => ({
    attachTo: {
      element: step === 1 ? '.step_coban_1' : step === 2 ? '.step_coban_2' : `.step_coban_${step}`,
      on: step <= 2 ? 'bottom' : 'top',
    },
    content: {
      title: t(`qr.tour.basic.${step}.title`),
      description: t(`qr.tour.basic.${step}.desc`),
    },
  })),
)

const advancedSteps = computed(() =>
  [1, 2, 3, 4, 5, 6, 7, 8].map((step) => ({
    attachTo: {
      element: step === 1 ? '.step_coban_2' : `.step_nangcao_${step - 1}`,
      on: step <= 2 ? 'bottom' : 'top',
    },
    content: {
      title: t(`qr.tour.adv.${step}.title`),
      description: t(`qr.tour.adv.${step}.desc`),
    },
  })),
)

// Mở tour nâng cao mỗi lần chuyển sang tab advanced (như hành vi cũ).
watch(tab, (value) => {
  if (typeof window !== 'undefined' && window.__PRERENDER__) return
  if (value === 'advanced' && typeof advancedWrapper.value?.start === 'function') {
    advancedWrapper.value.start()
  }
})

onMounted(() => {
  prefillFromQuery()
  // Khi prerender (scripts/prerender.mjs) không chạy tour để HTML tĩnh không dính overlay.
  if (typeof window !== 'undefined' && window.__PRERENDER__) return
  if (typeof basicWrapper.value?.start === 'function') basicWrapper.value.start()
})
</script>

<template>
  <section class="pb-12">
    <QrForm
      :types="qrTypes"
      :active-type="activeType"
      :data="data"
      :tab="tab"
      :options="options"
      @update:data="data = $event"
      @update:active-type="activeType = $event"
      @update:tab="tab = $event"
      @update:options="updateOptions"
    />
    <QrPreview
      :value="data"
      :revision="revision"
      :dots="qrDots"
      :bg="qrBg"
      :image="options.logoImage"
      :size="options.size"
      :format="options.format"
      :download-name="DOWNLOAD_NAME"
    />
    <VOnboardingWrapper
      ref="basicWrapper"
      :steps="basicSteps"
      :options="tourOptions"
    />
    <VOnboardingWrapper
      ref="advancedWrapper"
      :steps="advancedSteps"
      :options="tourOptions"
    />
  </section>
</template>
