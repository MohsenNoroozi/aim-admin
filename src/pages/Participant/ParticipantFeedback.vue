<template>
  <div class="row q-col-gutter-md reverse">
    <div class="col-12 col-md-auto">
      <q-card class="q-mb-md">
        <q-card-section>
          <div class="flex justify-between">
            <div class="section-title">Date/Time</div>
            <q-chip icon="access_time" dense color="grey-4" size="12px" :label="date.getDateDiff(submission?.['completedAt'], submission?.['startedAt'], 'minutes') + ' min'" />
          </div>
          <DateTimeComponent
              :model-value="submission['startedAt']"
              label="Started"
              input-class="text-h6 text-bold"
              class="q-mb-md"
              @update:model-value="v => updateSubmission('startedAt', v)"
              :loading="loading === 'update-startedAt'"
          />
          <DateTimeComponent
              :model-value="submission['completedAt']"
              label="Completed"
              input-class="text-h6 text-bold"
              :loading="loading === 'update-completedAt'"
              @update:model-value="v => updateSubmission('completedAt', v)"
          />
        </q-card-section>
      </q-card>
      <q-card class="q-mb-md">
        <q-card-section>
          <div class="section-title">Metadata</div>
          <q-input :model-value="submission?.meta?.ip ?? ''" label="IP" outlined dense readonly class="q-mb-sm" />
          <q-input :model-value="`${format.capitalize(submission?.meta?.['device_type'] ?? '')} ${deviceDim}`" label="Device Type" outlined dense readonly class="q-mb-sm" />
          <q-input :model-value="submission?.meta?.['timezone']?.['name'] ?? ''" label="Timezone" outlined dense readonly class="q-mb-sm" />
          <q-input :model-value="submission?.meta?.['browser_language'] ?? ''" label="Language" outlined dense readonly class="q-mb-sm" />
        </q-card-section>
      </q-card>
    </div>

    <div class="col-12 col-md">
      <q-card class="q-mb-md">
        <q-card-section>
          <div class="flex justify-between q-mb-md">
            <div class="section-title">Satisfaction</div>
            <q-btn label="Save" icon="save" color="primary" flat dense padding="4px 12px" :loading="loading === 'update-satisfaction'" @click="updateSubmission('satisfaction', submission['satisfaction'])" />
          </div>
          <div class="rating-container q-py-lg q-px-xs-sm q-px-md-xl">
            <q-rating
                v-model="submission.satisfaction"
                :icon="ratingIcons"
                :color-selected="selectedRating.color"
                :icon-selected="selectedRating[submission.satisfaction]"
                color="grey-4"
                max="5"
                name="satisfaction"
                size="5em"
            />
            <transition name="fade">
              <div v-if="submission.satisfaction" :class="`text-${selectedRating.color}`" class="text-h5 text-center text-bold q-mt-sm">
                {{ selectedRating.label }}
              </div>
            </transition>
          </div>
        </q-card-section>
      </q-card>

      <q-card class="q-mb-md">
        <q-card-section>
          <div class="flex justify-between q-mb-md">
            <div class="section-title">Experience</div>
            <q-btn label="Save" icon="save" color="primary" flat dense padding="4px 12px" :loading="loading === 'update-experience'" @click="updateSubmission('experience', submission['experience'])" />
          </div>
          <div class="q-px-lg q-my-md">
            <div class="text-caption text-grey-7 q-mb-sm">Question clarity</div>
            <q-option-group
                v-model="submission['experience']['clarity']"
                :options="clarityOptions"
                color="primary"
                dense
                size="md"
                type="radio"
            />
          </div>

          <div class="q-px-lg q-my-md">
            <div class="text-caption text-grey-7 q-mb-sm">Assessment length</div>
            <q-option-group
                v-model="submission['experience']['length']"
                :options="lengthOptions"
                color="primary"
                dense
                size="md"
                type="radio"
            />
          </div>

          <div class="q-px-lg q-my-md">
            <div class="text-caption text-grey-7 q-mb-sm">Other aspects</div>
            <q-option-group
                v-model="submission['experience']['other_reasons']"
                :options="otherReasons"
                color="primary"
                dense
                size="md"
                type="checkbox"
            />
          </div>
        </q-card-section>
      </q-card>

      <q-card class="q-mb-md">
        <q-card-section>
          <div class="flex justify-between q-mb-md">
            <div class="section-title">Feedback</div>
            <q-btn label="Save" icon="save" color="primary" flat dense padding="4px 12px" :loading="loading === 'update-feedback'" @click="updateSubmission('feedback', submission['feedback'])" />
          </div>
          <q-input
              v-model="submission['feedback']"
              type="textarea"
              rows="8"
              filled
          />
        </q-card-section>
      </q-card>

      <q-btn :loading="loading === 'deleteSubmission'" color="negative" icon="delete" label="Delete Participant" outline @click="confirmSubmissionDelete"/>
    </div>
  </div>
</template>

<script setup>
import {computed, ref, toRefs} from "vue"
import {date, format, useQuasar} from "quasar"
import {useRouter} from "vue-router"
import {api} from "boot/xhr.js"
import {SATISFACTIONS} from "boot/constants.js"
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

const selectedRating = computed(() => SATISFACTIONS[submission.value?.satisfaction] ?? {icon: '', color: 'grey', label: ''})
const ratingIcons = computed(() => Array.from({length: 5}, (_, i) => SATISFACTIONS[i + 1]?.['icon']))
const deviceDim = computed(() => props.submission?.meta?.['screen']?.['width']
    ? `(${props.submission?.meta?.['screen']?.['width']} × ${props.submission?.meta?.['screen']?.['height']} px)`
    : '')

const clarityOptions = [
  {label: 'Questions were clear', value: 'clarity_good'},
  {label: 'Questions were confusing', value: 'clarity_bad'},
  {label: 'Neither / No opinion', value: 'clarity_neutral'}
]

const lengthOptions = [
  {label: 'Good length', value: 'good_length'},
  {label: 'Too long', value: 'too_long'},
  {label: 'Too short', value: 'too_short'}
]

const otherReasons = [
  {label: 'Technical issues', value: 'technical_issues'},
  {label: 'Helpful for learning', value: 'helpful_learning'},
  {label: 'Would recommend to others', value: 'would_recommend'}
]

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
