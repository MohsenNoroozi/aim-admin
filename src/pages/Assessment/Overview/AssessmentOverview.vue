<template>
  <div class="row">
    <div class="col-12">
      <AssessmentOverviewKPIs :assessment-id="assessment.id" />
    </div>
    <div class="col-12 col-md-6">
      <AssessmentOverviewPillars :assessment-id="assessment.id" />
    </div>
  </div>
</template>

<script setup lang="ts">
import AssessmentOverviewKPIs from "pages/Assessment/Overview/AssessmentOverviewKPIs.vue"
import AssessmentOverviewPillars from "pages/Assessment/Overview/AssessmentOverviewPillars.vue"

defineProps({
  assessment: { type: Object, required: true },
})
</script>

<style scoped lang="scss">

</style>
