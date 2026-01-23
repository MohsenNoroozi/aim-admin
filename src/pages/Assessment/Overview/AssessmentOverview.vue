<template>
  <div class="row reverse q-col-gutter-md">
    <div class="col-12 col-md-auto">
      <AssessmentOverviewKPIs
          :participantsCount="data.participantsCount"
          :avgSatisfaction="data.avgSatisfaction"
          :overallScore="data.overallScore"
          :assessmentLevel="data.assessmentLevel"
          :loading="loading"
          style="width:300px;max-width:100vw"
      />
    </div>
    <div class="col-12 col-md">
      <AssessmentOverviewPillars :pillars="data.pillars" :loading="loading" />
    </div>
  </div>
  <div class="row reverse q-col-gutter-md">
    <div class="col-12">
      <AssessmentOverviewQuestions />
    </div>
  </div>
</template>

<script setup lang="ts">
import {onMounted, ref} from "vue"
import {useRoute} from "vue-router"
import {api} from 'boot/xhr'
import AssessmentOverviewKPIs from "pages/Assessment/Overview/AssessmentOverviewKPIs.vue"
import AssessmentOverviewPillars from "pages/Assessment/Overview/AssessmentOverviewPillars.vue"
import AssessmentOverviewQuestions from "pages/Assessment/Overview/AssessmentOverviewQuestions.vue"

defineProps({
  assessment: {type: Object, default: () => ({pillars: []})},
})

const route = useRoute()
const loading = ref(false)
const data = ref({
  participantsCount: 0,
  avgSatisfaction: 0,
  overallScore: 0,
  pillars: [],
  assessmentLevel: null,
})

onMounted(() => {
  loading.value = true
  api()
      .get(`/assessments/${route.params?.id}/overview-data`)
      .then(r => data.value = r.data)
      .finally(() => loading.value = false)
})
</script>