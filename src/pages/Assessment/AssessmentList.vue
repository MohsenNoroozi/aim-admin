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

    <div class="column full-height" style="height:calc(100vh - 185px)!important">
      <div class="col full-width">
        <div class="table-container">
          <q-table
            v-model:pagination="pagination"
            :columns="columns" :loading="loading === 'getAssessment'"
            :rows="assessments" bordered
            class="full-height"
            flat
            separator="vertical"
            @request="onRequest"
          >
            <template v-slot:top="props">
              <q-input v-model="search" autofocus color="primary" debounce="300" dense filled placeholder="Search Assessments" type="search" clearable>
                <template v-slot:prepend>
                  <q-icon name="search"/>
                </template>
              </q-input>
              <q-space/>
              <q-btn :icon="props.inFullscreen ? 'fullscreen_exit' : 'fullscreen'" :ripple="false" class="q-ml-md" dense flat round @click="props.toggleFullscreen"/>
            </template>

            <template v-slot:body="props">
              <q-tr>
                <q-td>
                  <router-link :to="{name: 'Assessment Details', params: {id: props.row.id}}" target="_blank">
                    <div>{{ props.row?.['title'] ?? '' }}</div>
                  </router-link>
                </q-td>
                <q-td class="text-center">
                  <router-link :to="{name: 'Assessment Details', params: {id: props.row.id}}" target="_blank">
                    <code>{{ props.row?.['uuid'] ?? '' }}</code>
                  </router-link>
                </q-td>
                <q-td class="text-center">
                  <router-link :to="{name: 'Assessment Details', params: {id: props.row.id}}" target="_blank">
                    <div>{{
                        props.row?.['startsAt'] ? date.formatDate(props.row?.['startsAt'], 'DD/MM/YYYY') : ''
                      }}
                    </div>
                  </router-link>
                </q-td>
                <q-td class="text-center">
                  <router-link :to="{name: 'Assessment Details', params: {id: props.row.id}}" target="_blank">
                    <div>{{
                        props.row?.['expiresAt'] ? date.formatDate(props.row?.['expiresAt'], 'DD/MM/YYYY') : ''
                      }}
                    </div>
                  </router-link>
                </q-td>
                <q-td class="text-center">
                  <router-link :to="{name: 'Assessment Details', params: {id: props.row.id}}" target="_blank">
                    <q-icon :color="props.row?.['isActive'] ? 'grey-7' : 'grey'" :name="props.row?.['isActive'] ? 'check_circle' : 'highlight_off'"
                            class="q-mx-auto" size="sm"/>
                  </router-link>
                </q-td>
                <q-td>
                  <q-item dense>
                    <q-item-section thumbnail>
                      <q-avatar color="teal-1" round>
                        <q-img v-if="props.row?.['organisation']?.['logo']" :ratio="1"
                               :src="props.row['organisation']['logo']" color="grey-5" fit="cover" position="0 50%">
                          <template v-slot:loading>
                            <q-spinner-ios size="md"/>
                          </template>
                        </q-img>
                        <div v-else>
                          {{ props.row?.['organisation']?.['name'].charAt(0) ?? '' }}
                        </div>
                      </q-avatar>
                    </q-item-section>
                    <q-item-section>
                      <q-item-label lines="1">{{ props.row?.['organisation']?.['name'] ?? '' }}</q-item-label>
                    </q-item-section>
                  </q-item>
                </q-td>
              </q-tr>
            </template>

            <template v-slot:bottom="scope">
              <div class="flex justify-between items-center full-width q-pa-xs">
                <div class="text-body2">Total Records: <b>{{ pagination.rowsNumber }}</b></div>
                <q-space/>
                <q-select
                  v-model="scope.pagination.rowsPerPage"
                  :options="[10, 20, 50, 100]"
                  borderless color="primary" dense flat
                  @update:model-value="onRowsPerPageChange"
                />
                <q-separator spaced vertical/>

                <q-pagination
                  v-model="scope.pagination.page"
                  :boundary-numbers="false"
                  :ellipses="true"
                  :max="Math.ceil(pagination.rowsNumber / pagination.rowsPerPage)"
                  :max-pages="6"
                  active-color="primary"
                  boundary-links
                  color="grey-8"
                  @update:model-value="onPageChange"
                />
              </div>
            </template>
          </q-table>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import {ref, watch} from "vue"
import {date, useQuasar} from "quasar"
import {useRouter} from "vue-router"
import {api} from "boot/xhr.js"
import OrganisationFilter from "components/Filter/OrganisationFilter.vue"

const $q = useQuasar()
const router = useRouter()
const loading = ref('')
const assessments = ref([])
const search = ref('')
const pagination = ref({
  page: 0,
  sortBy: 'title',
  descending: false,
  rowsPerPage: 50,
  rowsNumber: 0,
})
const createDialog = ref(false)
const newAssessment = ref({organisationId: '', title: ''})

const columns = [
  {name: 'title', label: 'Title', field: 'title', sortable: true},
  {name: 'uuid', label: 'UUID', field: 'uuid', sortable: true},
  {name: 'startsAt', label: 'Available from', field: 'startsAt', sortable: true},
  {name: 'expiresAt', label: 'Due at', field: 'expiresAt', sortable: true},
  {name: 'isActive', label: 'Active', field: 'isActive', sortable: true},
  {name: 'organisation', label: 'Organisation', field: 'organisation', sortable: true},
]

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

const fetchData = (page = pagination.value.page, rowsPerPage = pagination.value.rowsPerPage, sortBy = pagination.value.sortBy, descending = pagination.value.descending) => {
  loading.value = 'getAssessments'
  api()
    .get('/assessments', {
      params: {
        page,
        rowsPerPage,
        sortBy,
        descending,
        search: search.value
      }
    })
    .then(r => {
      pagination.value.rowsNumber = r.data['total']
      pagination.value.page = r.data['current_page']
      pagination.value.rowsPerPage = r.data['per_page']
      pagination.value.sortBy = sortBy
      pagination.value.descending = descending
      assessments.value = r.data.data
    })
    .finally(() => loading.value = '')
}

const onPageChange = page => {
  pagination.value.page = page
  fetchData(page)
}

const onRowsPerPageChange = rowsPerPage => fetchData(0, rowsPerPage)

const onRequest = props => {
  const {page, rowsPerPage, sortBy, descending} = props.pagination
  fetchData(page, rowsPerPage, sortBy, descending)
}

watch(search, () => {
  const {rowsPerPage, sortBy, descending} = pagination.value
  fetchData(0, rowsPerPage, sortBy, descending)
}, { immediate: true })
</script>

<style lang="scss" scoped>
:deep(.table-container) {
  height: 100%;
  width: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

:deep(.q-table__middle) {
  overflow: auto !important;
}

:deep(table.q-table) {
  overflow: auto;
  thead tr {
    position: sticky;
    top: 0;
    z-index: 10;
    background-color: #fff;
    color: $grey-5;
    height: 56px;
    box-shadow: 0 2px 4px rgba(0,0,0,.1);
    &:not(.q-table__progress) th {
      font-size: .875rem !important;
      font-weight: bold;
      min-width: 99px;
      padding: 16px 8px !important;
      text-align: center;
    }
  }

  tbody tr {
    td {
      padding: 4px 8px !important;
      cursor: pointer;
      a:not(.q-item) {
        display: flex !important;
        flex-direction: column;
        justify-content: center;
        width: 100%;
        height: 100%;
        color: inherit;
        text-decoration: none;
        &:hover {
          text-shadow: 0 2px 2px rgba(0, 0, 0, 0.12);
        }
      }
    }
    &:nth-child(even) td {
      background-color: rgba(0, 0, 0, 0.05) !important;
      border-bottom: none !important;
    }
  }

  .q-item--dense {
    min-height: 24px !important;
    padding-right: 4px !important;
  }
}
</style>
