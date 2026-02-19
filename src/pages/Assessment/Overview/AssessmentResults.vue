<template>
  <div class="row reverse q-col-gutter-md">
    <div class="col-12 col-md-auto">
      <AssessmentResultsKPIs
          :participantsCount="data.participantsCount"
          :overallScore="data.overallScore"
          :assessmentLevel="data.assessmentLevel"
          :loading="loading"
          style="width:300px;max-width:100vw"
      />
    </div>
    <div class="col-12 col-md">
      <AssessmentResultsPillars :pillars="data.pillars" :maturity-levels="assessment?.maturityLevels ?? []" :loading="loading" />
    </div>
  </div>
  <div class="row q-col-gutter-md">
    <div class="col-12">
      <AssessmentResultsQuestions :assessment="assessment" />
    </div>
    <div class="col-12">
      <AssessmentResultsDemographics />
    </div>
  </div>
</template>

<script setup lang="ts">
import {onMounted, ref} from "vue"
import {useRoute} from "vue-router"
import {api} from 'boot/xhr'
import AssessmentResultsKPIs from "pages/Assessment/Overview/AssessmentResultsKPIs.vue"
import AssessmentResultsPillars from "pages/Assessment/Overview/AssessmentResultsPillars.vue"
import AssessmentResultsQuestions from "pages/Assessment/Overview/AssessmentResultsQuestions.vue"
import AssessmentResultsDemographics from "pages/Assessment/Overview/AssessmentResultsDemographics.vue"

defineProps({
  assessment: {
    type: Object,
    default: () => ({
      pillars: [],
      maturityLevels: [],
    })
  },
})

const route = useRoute()
const loading = ref(false)
const data = ref({
  participantsCount: 0,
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