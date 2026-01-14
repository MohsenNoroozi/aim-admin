<template>
  <div class="row reverse q-col-gutter-md">
    <div class="col-12 col-md-auto">
      <AssessmentOverviewKPIs :assessment-id="assessment.id" style="width:300px;max-width:100vw" />
    </div>
    <div class="col-12 col-md">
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
