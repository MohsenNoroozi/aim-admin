<template>
  <div class="row q-col-gutter-lg reverse">
    <div class="col-12 col-md-auto">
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
            style="width:300px"
          />
        </q-card-section>
      </q-card>
      <q-card>
        <q-card-section>
          <div class="section-title">Duo to</div>
          <DateComponent
            :model-value="assessment?.['expiresAt'] ?? null"
            @update:model-value="v => updateAssessment('expiresAt', v)"
            :loading="loading === 'update-expiresAt'"
            style="width:300px"
          />
        </q-card-section>
      </q-card>
    </div>
    <div class="col-12 col-md">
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
            <div class="col-12">
              <div class="text-subtitle2 q-mb-xs q-px-md" style="color:rgba(0,0,0,.6)">Introduction</div>
              <q-editor
                :model-value="assessment?.intro ?? ''"
                @update:model-value="v => localIntro = v"
                :toolbar="[
                    [
                      { label: $q.lang.editor.align, icon: $q.iconSet.editor.align, fixedLabel: true, options: ['left', 'center', 'right', 'justify'] },
                      'unordered', 'ordered', 'outdent', 'indent'
                    ],
                    ['bold', 'italic', 'strike', 'underline', 'subscript', 'superscript'],
                    ['hr', 'link'],
                    [
                      {label: $q.lang.editor.formatting, icon: $q.iconSet.editor.formatting, list: 'no-icons', options: ['p', 'h6', 'h5', 'h4', 'h3', 'h2', 'h1', 'code']},
                      'removeFormat'
                    ],
                    ['save']
                  ]"
                height="256px"
                placeholder="Type your text here"
              >
                <template v-slot:save>
                  <q-btn color="primary" icon="save" label="Save" padding="2px 8px" size="12px" @click="updateAssessment('intro', localIntro)"/>
                </template>
              </q-editor>
            </div>
          </div>
        </q-card-section>
      </q-card>
      <q-btn :loading="loading === 'deleteAssessment'" color="negative" icon="delete" label="Delete Assessment" outline
             @click="confirmAssessmentDelete"/>
    </div>
  </div>
</template>

<script setup>
import {ref, toRefs} from "vue"
import {useQuasar} from "quasar"
import {useRouter} from "vue-router"
import {api} from "boot/xhr.js"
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
const localIntro = ref('')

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
</script>
