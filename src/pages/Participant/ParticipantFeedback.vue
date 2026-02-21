<template>
  <div class="row q-col-gutter-md">
    <div class="col-12 col-md-auto">
      <q-card class="q-mb-md">
        <q-card-section>
          <div class="flex justify-between">
            <div class="section-title">Date/Time</div>
            <q-chip icon="access_time" dense color="grey-4" size="12px" :label="date.getDateDiff(submission?.['completedAt'], submission?.['startedAt'], 'minutes') + ' min'" />
          </div>
          <DateTimeComponent
              :model-value="submission['startedAt'] ?? null"
              label="Started"
              input-class="text-h6 text-bold"
              class="q-mb-md"
              @update:model-value="v => updateSubmission('startedAt', v)"
              :loading="loading === 'update-startedAt'"
          />
          <DateTimeComponent
              :model-value="submission?.['completedAt'] ?? null"
              label="Completed"
              input-class="text-h6 text-bold"
              :loading="loading === 'update-completedAt'"
              @update:model-value="v => updateSubmission('completedAt', v)"
          />
        </q-card-section>
      </q-card>
      <q-btn :loading="loading === 'deleteSubmission'" color="negative" icon="delete" label="Delete Participant" outline @click="confirmSubmissionDelete"/>
    </div>

    <div class="col-12 col-md">

    </div>
  </div>
</template>

<script setup>
import {ref, toRefs} from "vue"
import {date, useQuasar} from "quasar"
import {useRouter} from "vue-router"
import {api} from "boot/xhr.js"
import DateTimeComponent from "components/DateTimeComponent.vue"
import CustomDialogComponent from "components/customDialogComponent.vue"

const props = defineProps({
  submission: {
    type: Object,
    required: true,
  },
}), {submission} = toRefs(props)

const $q = useQuasar()
const router = useRouter()
const loading = ref('')

const updateSubmission = (field, v) => {
  loading.value = `update-${field}`
  api()
      .put(`submissions/${props.submission?.id}`, {[field]: v})
      .then(r => {
        submission.value[field] = r.data?.[field] ?? null
        if (field === 'organisationId') {submission.value.organisation = r.data?.organisation ?? {}}
        $q.notify({type: "positive", message: 'Submission updated successfully'})
      })
      .finally(() => loading.value = '')
}

const confirmSubmissionDelete = () => {
  $q.dialog({
    component: CustomDialogComponent,
    componentProps: {
      title: `Are you sure you want to delete this participant?`,
    }
  }).onOk(() => {
    loading.value = 'deleteSubmission'
    api()
        .delete(`submissions/${props.submission.id}`)
        .then(r => {
          router.push({name: 'Participant List'})
          $q.notify({type: "positive", message: r.data.message ?? 'Participant deleted successfully'})
        })
        .finally(() => loading.value = '')
  })
}
</script>

<style lang="scss" scoped>
.rating-container {
  text-align: center !important;
  background: $grey-1;
  border-radius: 12px;
  border: 1px solid #e9ecef;
}

@media (min-width: 1024px) {
  .col-md-auto {
    width: 350px;
  }
}
</style>
