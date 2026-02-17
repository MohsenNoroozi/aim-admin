<template>
  <VueApexCharts
      v-if="isActive"
      type="bar"
      :height="360"
      :options="chartOptions"
      :series="series"
  />
</template>

<script setup>
import {computed, ref, onActivated, onDeactivated, onMounted} from 'vue'
import VueApexCharts from "vue3-apexcharts"
import {numberFormat} from "boot/helper.js"

const props = defineProps({
  series: {type: Array, default: () => []},
  ranges: {type: Array, default: () => []}, // [{min,max,color}, ...]
  title: {type: String, default: ''},
  xMin: {type: Number, default: 0},
  xMax: {type: Number, default: 4},
})

const isActive = ref(false)

const xAxisAnnotations = computed(() => {
  return (props.ranges || [])
      .filter(r => Number.isFinite(r?.min) && Number.isFinite(r?.max) && r?.color)
      .map(r => {
        const x1 = Number(r?.min ?? 0)
        const x2 = Number(r?.max ?? 0)
        return {
          x: Math.min(x1, x2),
          x2: Math.max(x1, x2),
          fillColor: r.color,
          opacity: 0.35,
          borderColor: 'transparent'
        }
      })
})

const chartOptions = computed(() => ({
  chart: {
    fontFamily: 'inherit',
    foreColor: '#374151',
    animations: {enabled: true}
  },
  plotOptions: {
    bar: {
      horizontal: true,
      borderRadius: 16,
      borderRadiusApplication: 'end'
    }
  },
  fill: {
    type: "gradient",
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.7,
      opacityTo: 0.9,
      stops: [0, 90, 100]
    }
  },
  title: {
    text: props.title,
    align: 'left',
    margin: 10,
    offsetX: 0,
    offsetY: 0,
    floating: false,
    style: {
      fontSize: '14px',
      fontWeight: 'bold',
      color: '#263238'
    },
  },
  colors: ['#f59e0b'],
  yaxis: {
    labels: {
      style: {
        fontSize: '12px',
        fontWeight: 700
      }
    }
  },
  xaxis: {
    min: props.xMin,
    max: props.xMax,
    tickAmount: 8,
    labels: {
      style: {fontSize: '12px'},
      formatter: v => numberFormat(v, 2)
    },
    axisBorder: {show: false},
    axisTicks: {show: true}
  },
  grid: {
    borderColor: '#e3e3e3',
    strokeDashArray: 4,
    xaxis: {lines: {show: false}},
    yaxis: {lines: {show: false}},
  },
  dataLabels: {
    enabled: true,
    textAnchor: 'end',
    offsetX: 0,
    style: {fontSize: '12px', colors: ['#000'], fontWeight: 600},
    background: {enabled: false},
    dropShadow: {
      enabled: true,
      left: 2,
      top: 2,
      opacity: 0.3
    },
    formatter: v => numberFormat(v, 2)
  },
  legend: {show: false},
  annotations: {
    xaxis: xAxisAnnotations.value
  }
}))

onActivated(() => isActive.value = true)
onDeactivated(() => isActive.value = false)
onMounted(() => setTimeout(() => isActive.value = true, 150))
</script>