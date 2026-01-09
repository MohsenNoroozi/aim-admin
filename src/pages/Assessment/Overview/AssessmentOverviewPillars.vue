<template>
  <q-card bordered flat class="q-mb-md">
    <q-card-section class="row items-center no-wrap q-gutter-sm">
      <div class="col">
        <div class="text-subtitle1 text-weight-bold">Pillar Performance</div>
        <div class="text-caption text-grey-7">
          Average score (%) and maturity level per pillar
        </div>
      </div>
    </q-card-section>

    <q-separator/>

    <q-card-section v-if="loading" class="q-pa-md">
      <q-skeleton height="520px"/>
    </q-card-section>

    <q-card-section v-else-if="pillars.length === 0" class="q-pa-md">
      <div class="text-grey-7">No completed submissions yet.</div>
    </q-card-section>

    <q-card-section v-else class="q-pa-none">
      <div class="chart-box">
        <apexchart
            :key="chartKey"
            type="radar"
            width="100%"
            height="100%"
            :options="radarOptions"
            :series="chartSeries"
        />
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup>
import {ref, computed, onMounted, nextTick} from 'vue'
import {api} from 'boot/xhr'
import {useRoute} from 'vue-router'

const route = useRoute()
const loading = ref(false)
const pillars = ref([])
const chartKey = ref(0)

const tooltipFormatter = (val, ctx) => {
  const idx = ctx.dataPointIndex
  const p = pillars.value[idx]
  const level = p?.maturityLevel?.name ? ` • ${p.maturityLevel.name}` : ''
  const rank = p?.rank ? ` (Rank #${p.rank})` : ''
  return `${Number(val).toFixed(2)}%${level}${rank}`
}

const chartSeries = computed(() => [{
  name: 'Avg score (%)',
  data: pillars.value,
  parsing: {
    x: 'name',
    y: 'avgPercent'
  }
}])

const radarOptions = computed(() => ({
  chart: {
    toolbar: {show: false},
    animations: {
      enabled: true,
      speed: 900,
      // animateGradually: {enabled: true, delay: 120},
      // dynamicAnimation: {enabled: true, speed: 650},
    },
    fontFamily: 'inherit',
    // reduce internal offsets that make radar look "small"
    offsetX: 0,
    offsetY: 0,
  },

  stroke: {width: 2},
  fill: {opacity: 0.18},
  markers: {size: 4, hover: {size: 6}},

  xaxis: {
    labels: {
      // make pillar titles bolder + darker
      style: {
        fontSize: '13px',
        fontWeight: 700,
        colors: 'rgba(0,0,0,0.75)',
      },
      trim: false,
      // pull labels a bit closer to chart
      offsetX: 0,
      offsetY: -10,
    },
  },

  yaxis: {
    min: 0,
    max: 100,
    tickAmount: 5,
    labels: {
      formatter: v => `${Math.round(v)}%`,
      style: {
        fontSize: '11px',
        colors: 'rgba(0,0,0,0.16)'
      },
    },
  },

  plotOptions: {
    radar: {
      size: '240',
      polygons: {
        strokeColors: 'rgba(0,0,0,0.08)',
        connectorColors: 'rgba(0,0,0,0.08)',
        fill: {colors: ['transparent']},
      },
    },
  },

  // remove padding around chart area as much as possible
  grid: {
    padding: {
      top: -20,
      right: -20,
      bottom: -120,
      left: -20,
    },
  },

  dataLabels: {enabled: false},

  tooltip: {y: {formatter: tooltipFormatter}},
  legend: {show: true, position: 'top'},
}))

onMounted(() => {
  loading.value = true
  api()
      .get(`/assessments/${route.params?.id}/overview/pillars-performance`)
      .then(r => pillars.value = (r?.data?.pillars ?? []))
      .finally(() => {
        loading.value = false
        nextTick()
        chartKey.value++ // first visible render animates
      })
})
</script>

<style scoped>
/* give the chart a big box AND remove extra padding from apex */
.chart-box {
  width: 100%;
  height: 460px;
  display: block;
}

/* IMPORTANT: ApexCharts adds its own padding; trim it */
.chart-box :deep(.apexcharts-canvas),
.chart-box :deep(.apexcharts-svg) {
  width: 100% !important;
  height: 100% !important;
}

.chart-box :deep(.apexcharts-inner) {
  transform: translate(0px, 0px) !important;
}
</style>