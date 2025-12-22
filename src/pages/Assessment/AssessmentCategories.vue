<template>
  <AssessmentPillars :assessment="assessment" />
  <AssessmentMaturityLevels :assessment="assessment" />
</template>

<script setup>
import AssessmentMaturityLevels from "pages/Assessment/AssessmentMaturityLevels.vue"
import AssessmentPillars from "pages/Assessment/AssessmentPillars.vue"

defineProps({
  assessment: {type: Object, required: true},
})
</script>
