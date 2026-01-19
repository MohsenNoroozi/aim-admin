<template>
  <q-icon :name="localObj.icon" size="56px" :color="localObj?.color ?? 'grey'">
    <q-tooltip :delay="500" anchor="top middle" self="top left">{{ localObj?.label ?? '' }}</q-tooltip>
  </q-icon>
</template>

<script setup>
import {computed} from "vue"
import {SATISFACTIONS} from "boot/constants.js"
const props = defineProps({
  satisfaction: {type: [Number, String], required: true}
})
const localObj = computed(() => SATISFACTIONS[props.satisfaction ? Math.round(Number(props.satisfaction)) : 3])
</script>
