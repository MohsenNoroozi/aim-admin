<template>
  <q-card bordered flat class="q-mb-md">
    <q-card-section style="min-height:407px">
      <q-inner-loading class="transparent" :showing="loading" transition-duration="500">
        <template v-slot:default>
          <div class="text-center">
            <q-spinner-hourglass color="grey-9" size="1.5em"/>
            <div class="text-grey-9">Loading, Please wait...</div>
          </div>
        </template>
      </q-inner-loading>
      <HorizontalBarRanges
          v-if="pillars && pillars.length"
          :series="chartSeries"
          :ranges="ranges"
          :resolve-color="getMaturityLevel"
          title="Overall Results"
      />
      <div v-else-if="!loading" class="flex flex-center text-grey" style="min-height:360px">
        -- No data --
      </div>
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