<template>
  <div class="row reverse q-col-gutter-md">
    <div class="col-12 col-md-auto">
      <AssessmentOverviewKPIs style="width:300px;max-width:100vw" />
    </div>
    <div class="col-12 col-md">
      <AssessmentOverviewPillars />
    </div>
  </div>
  <div class="row reverse q-col-gutter-md">
    <div class="col-12">
      <AssessmentOverviewQuestions />
    </div>
  </div>
</template>

<script setup lang="ts">
import AssessmentOverviewKPIs from "pages/Assessment/Overview/AssessmentOverviewKPIs.vue"
import AssessmentOverviewPillars from "pages/Assessment/Overview/AssessmentOverviewPillars.vue"
import AssessmentOverviewQuestions from "pages/Assessment/Overview/AssessmentOverviewQuestions.vue"

defineProps({
  assessment: { type: Object, required: true },
})
</script>

<style scoped lang="scss">

</style>
