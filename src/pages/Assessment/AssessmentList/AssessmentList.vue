<template>
  <q-page class="q-px-md q-px-md-lg q-px-lg-xl">
    <q-toolbar>
      <div>
        <h6 class="page-title">Assessment List</h6>
        <q-breadcrumbs active-color="grey" class="text-grey q-mb-md">
          <q-breadcrumbs-el :to="{name: 'Home'}" exact label="Home"/>
          <q-breadcrumbs-el disable label="Assessment List"/>
        </q-breadcrumbs>
      </div>
      <q-space />
      <q-btn color="primary" label="Create Assessment" no-caps rounded @click="createDialog = true"/>
      <q-dialog v-model="createDialog" backdrop-filter="blur(4px)" persistent>
        <q-card style="width:90%;min-width:300px;max-width:500px">
          <q-card-section>
            <div class="text-h6">Create New Assessment</div>
          </q-card-section>
          <q-form @submit="createAssessment">
            <q-card-section>
              <q-input v-model="newAssessment.title" autofocus outlined bottom-slots label="Assessment Title" />
              <OrganisationFilter v-model="newAssessment.organisationId" class="q-mb-md" />
            </q-card-section>
            <q-card-actions align="right">
              <q-btn v-close-popup flat label="Cancel"/>
              <q-btn
                :disable="!(newAssessment.title && newAssessment.organisationId)"
                :loading="loading === 'createAssessment'"
                color="primary"
                icon="add" label="Create"
                type="submit"
              />
            </q-card-actions>
          </q-form>
        </q-card>
      </q-dialog>
    </q-toolbar>
    <div class="column">
      <div class="col fit">
        <div class="table-container" style="height:calc(100vh - 180px)!important">
          <AssessmentsTable />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import {ref} from "vue"
import {useQuasar} from "quasar"
import {useRouter} from "vue-router"
import {api} from "boot/xhr.js"
import OrganisationFilter from "components/Filter/OrganisationFilter.vue"
import AssessmentsTable from "pages/Assessment/AssessmentList/AssessmentsTable.vue"

const $q = useQuasar()
const router = useRouter()
const loading = ref('')
const createDialog = ref(false)
const newAssessment = ref({organisationId: '', title: ''})

const createAssessment = () => {
  loading.value = 'createAssessment'

  api()
    .post('/assessments', {
      title: newAssessment.value.title,
      organisationId: newAssessment.value.organisationId,
    })
    .then(r => {
      $q.notify({type: "positive", message: 'Assessment created successfully'})
      router.push({name: 'Assessment Details', params: {id: r.data.id}})
    })
    .finally(() => loading.value = '')
}
</script>