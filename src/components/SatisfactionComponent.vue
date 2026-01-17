<template>
  <q-icon :name="localObj.icon" size="56px" :color="localObj.color">
    <q-tooltip :delay="500" anchor="top middle" self="top left">{{ localObj.text }}</q-tooltip>
  </q-icon>
</template>

<script setup>
import {computed} from "vue";

const props = defineProps({
  satisfaction: {type: [Number, String], required: true}
})

const localObj = computed(() => {
  switch (Math.round(Number(props.satisfaction))) {
    case 1:
      return {
        icon: "sentiment_very_dissatisfied",
        color: 'red-8',
        text: 'Very Dissatisfied',
      }
    case 2:
      return {
        icon: "sentiment_dissatisfied",
        color: 'deep-orange-6',
        text: 'Dissatisfied',
      }
    case 3:
      return {
        icon: "sentiment_neutral",
        color: 'amber-6',
        text: 'Neutral',
      }
    case 4:
      return {
        icon: "sentiment_satisfied_alt",
        color: 'light-green-6',
        text: 'Satisfied',
      }
    case 5:
      return {
        icon: "sentiment_very_satisfied",
        color: 'green-7',
        text: 'Very Satisfied',
      }
    default:
      return {
        icon: "sentiment_neutral",
        color: 'grey',
        text: 'Neutral',
      }
  }
})
</script>
