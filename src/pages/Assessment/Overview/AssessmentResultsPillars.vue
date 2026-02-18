<template>
  <q-card bordered flat class="q-mb-md">
    <q-card-section style="min-height:407px">
      <HorizontalBarRanges
          v-if="!loading"
          :series="chartSeries"
          :ranges="ranges"
          :resolve-color="getMaturityLevel"
          title="Overall Results"
      />
    </q-card-section>
  </q-card>
</template>

<script setup>
import {computed, inject} from 'vue'
import HorizontalBarRanges from "components/Charts/HorizontalBarRanges.vue"

const getMaturityLevel = inject('getMaturityLevel')

const props = defineProps({
  pillars: {type: Array, required: true},
  maturityLevels: {type: Array},
  loading: {type: Boolean, default: false}
})

const chartSeries = computed(() => [{
  name: 'Avg score',
  data: props.pillars,
  parsing: {
    x: 'name',
    y: 'avgScore'
  }
}])

const ranges = computed(() =>
    (props.maturityLevels ?? []).map(m => ({
      min: m?.minPercent ?? 0,
      max: m?.maxPercent ?? 0,
      color: m?.color ?? '#fff'
    }))
)
</script>