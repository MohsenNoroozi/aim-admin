<template>
  <div class="relative-position q-mb-md">
    <div class="text-subtitle1 text-bold q-mb-sm q-px-sm">{{ title }}</div>
    <div class="levels-bg" :style="{ background: levelGradient }" />
    <q-linear-progress
        v-for="row in rows"
        :key="row.id"
        size="32px"
        rounded
        :value="Number(row?.avg_score) / 4"
        track-color="transparent"
        class="q-mt-sm"
        :style="{color: getMaturityLevel(row?.['avg_score'] ?? 0)?.color ?? 'rgba(0, 0, 0, 0.12)'}"
    >
      <div class="absolute-full flex items-center justify-between text-black text-caption q-px-sm">
        <div class="text-subtitle1">{{ row.label }}</div>
        <div class="q-ml-sm text-subtitle2 text-bold">
          <q-chip dense icon="people" color="transparent">{{ row?.['participants_count'] ?? 0 }}</q-chip>
          <q-chip dense>{{ numberFormat(row?.['avg_score'] ?? 0, 2) }}</q-chip>
        </div>
      </div>
    </q-linear-progress>
  </div>
</template>

<script setup>
import {computed, inject} from 'vue'
import {numberFormat} from "boot/helper.js"

const props = defineProps({
  title: { type: String, default: '' },
  rows: { type: Array, default: () => [] },
  levels: { type: Array, default: () => [] },
})

const getMaturityLevel = inject('getMaturityLevel')

/*
  level background as horizontal gradient
  width = (max - min) / 4
  position = min / 4
*/
const levelGradient = computed(() => {
  const ranges = (props.levels || [])
      .filter(l => Number.isFinite(Number(l?.minPercent)) && Number.isFinite(Number(l?.maxPercent)))
      .sort((a, b) => a.order - b.order)

  const count = ranges.length
  if (!count) return ''

  const light = 245  // #f5f5f5
  const dark  = 170  // #aaaaaa
  const step  = count > 1 ? (light - dark) / (count - 1) : 0

  const stops = ranges.map((r, i) => {
    const start = (Number(r.minPercent) / 4) * 100
    const end   = (Number(r.maxPercent) / 4) * 100
    const gray = Math.round(light - step * i)
    const hex  = `#${gray.toString(16).padStart(2, '0').repeat(3)}`
    return `${hex} ${start}%, ${hex} ${end}%`
  })

  return `linear-gradient(to right, ${stops.join(',')})`
})
</script>

<style scoped>
.levels-bg {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  opacity: 0.6;
  z-index: 0;
  border-radius: 8px;
}
.q-linear-progress {
  border: 1px solid rgba(0, 0, 0, 0.12);
}
</style>
