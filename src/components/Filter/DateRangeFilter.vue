<template>
  <q-input
    :model-value="label"
    class="cursor-pointer"
    dense
    input-class="cursor-pointer"
    label="Date Range"
    outlined
    readonly
    @click="showPopup = true"
  >
    <template v-slot:append>
      <q-icon class="cursor-pointer" name="event" @click.stop="showPopup = true"/>
      <q-popup-proxy v-model="showPopup" cover transition-hide="scale" transition-show="scale" @show="proxyRange = dateRangeQ">
        <q-date
          v-model="proxyRange"
          first-day-of-week="1"
          range
          today-btn
        >
          <div class="row items-center justify-end q-gutter-sm q-pa-sm">
            <q-btn v-close-popup color="primary" flat label="OK" @click="dateRangeQ = proxyRange" />
          </div>
        </q-date>
      </q-popup-proxy>
    </template>
  </q-input>
</template>

<script setup>
import {computed, ref} from 'vue'

const props = defineProps({
  /* v-model: { fromDate: 'YYYY-MM-DD' | null, toDate: 'YYYY-MM-DD' | null } */
  modelValue: {
    type: Object,
    default: () => ({fromDate: null, toDate: null})
  },
})

const emit = defineEmits(['update:modelValue'])

const showPopup = ref(false)
const proxyRange = ref(null)

const toIso = s => (s ? s.replaceAll('/', '-') : null)
const toSlash = s => (s ? s.replaceAll('-', '/') : null)

const pretty = iso => {
  if (!iso) return '…'
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.toLocaleDateString(undefined, {year: 'numeric', month: 'short', day: '2-digit'})
}

/**
 * Internal model adapted for <q-date> (expects YYYY/MM/DD)
 * Keep it as a single computed with get/set to avoid extra watchers.
 */
const dateRangeQ = computed({
  get() {
    const from = props.modelValue?.fromDate || null
    const to = props.modelValue?.toDate || null
    if (!from && !to) return null
    return {from: toSlash(from), to: toSlash(to)}
  },
  set(val) {
    if (!val) {
      emit('update:modelValue', {fromDate: null, toDate: null})
      return
    }
    emit('update:modelValue', {
      fromDate: toIso(val.from),
      toDate: toIso(val.to)
    })
  }
})

/* readonly display */
const label = computed(() => {
  const from = props.modelValue?.fromDate
  const to = props.modelValue?.toDate
  if (!from && !to) return ''
  return `${pretty(from)} → ${pretty(to)}`
})
</script>

<style lang="scss" scoped>
.q-field--outlined.q-field--readonly {
  :deep(.q-field__inner) {
    :before {
      border-style: solid !important;
    }
  }
}

:deep(.q-field__inner) {
  width: 224px !important;

  .q-field__control {
    height: 48px !important;
  }
}
</style>
