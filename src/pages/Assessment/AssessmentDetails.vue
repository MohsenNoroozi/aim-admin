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
          <div class="section-title">Start Date</div>
          <DateComponent
            :model-value="assessment?.['startsAt'] ?? null"
            @update:model-value="v => updateAssessment('startsAt', v)"
            :loading="loading === 'update-startsAt'"
          />
        </q-card-section>
      </q-card>
      <q-card class="q-mb-md">
        <q-card-section>
          <div class="section-title">End Date</div>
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
            Average Duration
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

      <q-card class="q-mb-md">
        <q-card-section>
          <q-item class="q-pa-none q-mb-md">
            <q-item-section>
              <q-item-label lines="1">
                <span class="section-title">Completion Settings</span>
              </q-item-label>
              <q-item-label caption lines="1">Content and actions shown after the participant completes the assessment.</q-item-label>
            </q-item-section>
          </q-item>

          <div class="q-mb-md">
            <div class="text-subtitle2 text-grey-8">Outro Text</div>
            <q-editor
                :model-value="assessment?.outro ?? ''"
                @update:model-value="v => assessment.outro = v"
                :loading="loading === 'update-outro'"
                :toolbar="[
                  [
                    { label: $q.lang.editor.align, icon: $q.iconSet.editor.align, fixedLabel: true, options: ['left', 'center', 'right', 'justify'] },
                    'unordered', 'ordered', 'outdent', 'indent'
                  ],
                  ['bold', 'italic', 'strike', 'underline', 'subscript', 'superscript'],
                  ['hr', 'link'],
                  [
                    { label: $q.lang.editor.formatting, icon: $q.iconSet.editor.formatting, list: 'no-icons', options: [ 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'code' ] },
                    'removeFormat'
                  ],
                  ['save']
                ]"
                height="192px"
                placeholder="Type your text here"
            >
              <template v-slot:save>
                <q-btn color="primary" icon="save" label="Save" padding="2px 8px" size="12px" @click="updateAssessment('outro', assessment.outro)" />
              </template>
            </q-editor>
          </div>

          <q-input
              v-model="assessment.redirectUrl"
              @update:model-value="v => updateAssessment('redirectUrl', v)"
              label="Redirect URL"
              :loading="loading === 'update-redirectUrl'"
              debounce="750"
              outlined
              bottom-slots
              type="url"
              :rules="[v => !v || v.startsWith('https://') || 'URL must start with https://']"
              placeholder="https://example.com"
              lazy-rules
          >
            <template v-slot:append>
              <q-btn
                  v-if="!assessment.redirectUrl && assessment?.organisation?.['websiteLink']"
                  flat
                  icon="language"
                  round
                  size="sm"
                  @click="assessment.redirectUrl = assessment.organisation['websiteLink'];updateAssessment('redirectUrl', assessment.redirectUrl)"
              >
                <q-tooltip>Use organisation website URL</q-tooltip>
              </q-btn>
              <q-btn
                  v-if="assessment.redirectUrl"
                  flat
                  icon="open_in_new"
                  round
                  size="sm"
                  @click="openURL(assessment.redirectUrl)"
              />
            </template>
          </q-input>
        </q-card-section>
      </q-card>

      <q-btn :loading="loading === 'deleteAssessment'" color="negative" icon="delete" label="Delete Assessment" outline @click="confirmAssessmentDelete"/>
    </div>
  </div>
</template>

<script setup>
import {nextTick, ref, toRefs, watch} from "vue"
import {debounce, openURL, useQuasar} from "quasar"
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
