<template>
  <div class="row q-col-gutter-md reverse">
    <div class="col-12 col-sm-6 col-md-auto">
      <q-card class="q-mb-md">
        <q-card-section class="text-center">
          <div class="text-left section-title">Status</div>
          <q-btn-toggle
            :model-value="assessment['isActive']"
            :options="[ { label: 'Active', value: true, icon: 'check' }, { label: 'Inactive', value: false, icon: 'close' }]"
            :ripple="false"
            glossy
            no-caps
            push rounded spread
            toggle-color="secondary" @update:model-value="changeIsActive"
          />
        </q-card-section>
      </q-card>
      <q-card class="q-mb-md">
        <q-card-section>
          <div class="section-title">Available from</div>
          <DateComponent
            :model-value="assessment?.['startsAt'] ?? null"
            @update:model-value="v => updateAssessment('startsAt', v)"
            :loading="loading === 'update-startsAt'"
          />
        </q-card-section>
      </q-card>
      <q-card class="q-mb-md">
        <q-card-section>
          <div class="section-title">Duo to</div>
          <DateComponent
            :model-value="assessment?.['expiresAt'] ?? null"
            @update:model-value="v => updateAssessment('expiresAt', v)"
            :loading="loading === 'update-expiresAt'"

          />
        </q-card-section>
      </q-card>
      <q-card class="q-mb-md">
        <q-card-section>
          <div class="section-title">
            Estimated Duration
            <q-spinner-ios v-if="loading === 'update-estimatedDuration'" class="q-mx-xs" size="11px"  />
          </div>
          <div class="field-width">
            <q-input
              :model-value="assessment?.['estimatedDuration']"
              @update:model-value="v => {localEstDuration = Number(v);debouncedUpdateAssessment('estimatedDuration', v)}"
              input-class="text-center text-h5 text-bold"
              class="q-mt-sm"
              type="number"
              filled
              :min="0"
              :max="120"
              :debounce="100"
              suffix="min"
            />
            <q-slider
              :model-value="localEstDuration ?? 0"
              @change="v => {assessment['estimatedDuration'] = Number(v);updateAssessment('estimatedDuration', v)}"
              :min="0"
              :max="120"
              :step="5"
              label
            />
            <div class="text-caption text-grey-7 q-mt-xs">
              Optional. Participants are not time-limited
            </div>
          </div>
        </q-card-section>
      </q-card>
    </div>
    <div class="col-12 col-sm-6 col-md">
      <q-card class="q-mb-md">
        <q-card-section>
          <div class="section-title">General</div>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-input v-model="assessment.title" :loading="loading === 'update-title'" bottom-slots
                       debounce="750" outlined hide-bottom-space label="Assessment Title"
                       @update:model-value="v => updateAssessment('title', v)"
              />
            </div>
            <div class="col-12 col-md-6">
              <OrganisationFilter :model-value="assessment.organisation?.id" @update:model-value="v => updateAssessment('organisationId', v)" :hide-dropdown-icon="false" :clearable="false" />
            </div>
          </div>
        </q-card-section>
      </q-card>

      <AssessmentTips :assessment="assessment" />

      <q-btn :loading="loading === 'deleteAssessment'" color="negative" icon="delete" label="Delete Assessment" outline @click="confirmAssessmentDelete"/>
    </div>
  </div>
</template>

<script setup>
import {nextTick, ref, toRefs, watch} from "vue"
import {debounce, useQuasar} from "quasar"
import {useRouter} from "vue-router"
import {api} from "boot/xhr.js"
import AssessmentTips from "pages/Assessment/AssessmentTips.vue"
import DateComponent from "components/DateComponent.vue"
import OrganisationFilter from "components/Filter/OrganisationFilter.vue"
import CustomDialogComponent from "components/customDialogComponent.vue"

const props = defineProps({
  assessment: {
    type: Object,
    required: true
  },
}), {assessment} = toRefs(props)

const $q = useQuasar()
const router = useRouter()
const loading = ref('')
const localEstDuration = ref(props.assessment?.estimatedDuration ?? null)

const changeIsActive = () => {
  const status = assessment.value?.['isActive'] ?? true
  $q.dialog({
    title: 'Change Status',
    message: 'Are you sure you want to ' + (status ? 'inactivate' : 'activate') + ' this assessment?',
    cancel: true,
    persistent: true,
    ok: {
      label: 'Yes, ' + (status ? 'Inactivate' : 'Activate'),
      color: 'primary',
    }
  }).onOk(() => updateAssessment('isActive', !status))
}

const confirmAssessmentDelete = () => {
  $q.dialog({
    component: CustomDialogComponent,
    componentProps: {
      title: `Are you sure you want to delete ${props.assessment['title'] ?? 'this organisation'}?`,
    }
  }).onOk(() => {
    loading.value = 'deleteAssessment'
    api()
      .delete(`assessments/${props.assessment.id}`)
      .then(r => {
        router.push({name: 'Assessment List'})
        $q.notify({type: "positive", message: r.data.message ?? 'Assessment deleted successfully'})
      })
      .finally(() => loading.value = '')
  })
}

const updateAssessment = (field, v) => {
  loading.value = `update-${field}`
  api()
    .put(`assessments/${assessment.value['id']}`, {[field]: v})
    .then(r => {
      assessment.value[field] = r.data?.[field] ?? null
      if (field === 'organisationId') {assessment.value.organisation = r.data?.organisation ?? {}}
      $q.notify({type: "positive", message: 'Assessment updated successfully'})
    })
    .finally(() => loading.value = '')
}

const debouncedUpdateAssessment = debounce(updateAssessment, 1200)

watch(() => assessment.value['estimatedDuration'], v => nextTick(() => localEstDuration.value = Number(v ?? 0)), {immediate: true})
</script>

<style lang="scss" scoped>
@media (min-width: 1024px) {
  .col-md-auto {
    width: 350px;
  }
}

</style>
