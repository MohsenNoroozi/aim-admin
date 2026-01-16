<template>
  <q-card bordered flat class="q-mb-md">
    <q-card-section class="row items-center no-wrap q-gutter-sm">
      <div class="col">
        <div class="text-subtitle1 text-bold">Pillars Performance</div>
        <div class="text-caption text-grey-7">
          Average score and maturity level per pillar
        </div>
      </div>
    </q-card-section>
    <q-separator/>
    <q-card-section style="height:400px">
      <q-skeleton v-if="loading" height="400px"/>
      <div v-else-if="!pillars.length" class="text-grey-7">No completed submissions yet.</div>

      <div v-else class="row fit">
        <div class="col-auto flex flex-center">
          <q-list bordered class="q-mr-md">
            <q-item v-for="pillar in pillars" :key="pillar.id">
              <q-item-section>
                <q-item-label lines="1">{{ pillar.name }}</q-item-label>
              </q-item-section>
              <q-item-section v-if="getMaturityLevel(pillar?.['avgScore'] ?? 0)?.name" side>
                <q-chip :label="getMaturityLevel(pillar?.['avgScore'] ?? 0)?.name" color="positive" text-color="white" size="md" dense />
                <q-tooltip :delay="500" anchor="top left">Maturity Level</q-tooltip>
              </q-item-section>
              <q-item-section side>
                <q-avatar color="primary" text-color="white" size="md">
                  <div class="text-body2">{{ numberFormat(pillar?.['avgScore'] ?? 0, 2) }}</div>
                </q-avatar>
                <q-tooltip :delay="500" anchor="top right">Avg. Score</q-tooltip>
              </q-item-section>
            </q-item>
          </q-list>
        </div>
        <div class="col">
          <apexchart
              :key="chartKey"
              type="radar"
              width="100%"
              height="100%"
              :options="radarOptions"
              :series="chartSeries"
          />
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup>
import {ref, computed, watch, inject} from 'vue'
import {numberFormat} from "boot/helper.js"

const props = defineProps({
  pillars: {type: Array, required: true},
  loading: {type: Boolean, default: false}
})

const getMaturityLevel = inject('getMaturityLevel')

const chartKey = ref(0)

const chartSeries = computed(() => [{
  name: 'Avg score',
  data: props.pillars,
  parsing: {
    x: 'name',
    y: 'avgScore'
  }
}])

const radarOptions = computed(() => ({
  chart: {
    toolbar: {show: false},
    animations: {
      enabled: true,
      speed: 900,
    },
  },
  stroke: {width: 2},
  fill: {opacity: 0.18},
  markers: {size: 4, hover: {size: 6}},
  xaxis: {
    labels: {
      style: {
        fontSize: '13px',
        fontWeight: 700,
        colors: 'rgba(0,0,0,0.85)',
      },
    },
  },
  yaxis: {
    min: 0,
    max: 5,
    tickAmount: 5,
    labels: {
      formatter: v => numberFormat(v),
      style: {
        fontSize: '11px',
        colors: 'rgba(0,0,0,0.16)'
      },
    },
  },
  plotOptions: {
    radar: {
      size: '160',
      polygons: {
        strokeColors: 'rgba(0,0,0,0.08)',
        connectorColors: 'rgba(0,0,0,0.08)',
        fill: {colors: ['transparent']},
      },
    },
  },
  dataLabels: {enabled: false},
  tooltip: {y: {formatter: v => numberFormat(v, 2)}},
}))

watch(() => props.pillars, () => chartKey.value++, {immediate: true, deep: true})
</script>