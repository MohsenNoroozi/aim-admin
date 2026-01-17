<template>
  <q-page class="q-px-md q-px-md-lg q-px-lg-xl">
    <q-toolbar>
      <div>
        <h6 class="page-title">Participant List</h6>
        <q-breadcrumbs active-color="grey" class="text-grey q-mb-md">
          <q-breadcrumbs-el :to="{name: 'Home'}" exact label="Home"/>
          <q-breadcrumbs-el disable label="Participant List"/>
        </q-breadcrumbs>
      </div>
    </q-toolbar>

    <div class="column full-height" style="height:calc(100vh - 185px)!important">
      <div class="col full-width">
        <div class="table-container">
          <q-table
              v-model:pagination="pagination"
              :columns="columns" :loading="loading === 'getParticipant'"
              :rows="submissions" bordered
              class="full-height"
              flat
              separator="vertical"
              @request="onRequest"
          >
            <template v-slot:top>
              <q-input v-model="search" autofocus color="primary" :debounce="300" dense filled placeholder="Search Participants" type="search" clearable>
                <template v-slot:prepend>
                  <q-icon name="search"/>
                </template>
              </q-input>
              <q-space/>
              <AssessmentsFilter v-model="filters.assessments" />
            </template>

            <template v-slot:body="props">
              <q-tr>
                <q-td>
                  <q-item dense :to="{name: 'Organisation', params: {id: props.row?.assessment?.organisation?.id}}" target="_blank">
                    <q-item-section thumbnail>
                      <q-avatar color="teal-1" round>
                        <q-img v-if="props.row?.['assessment']?.['organisation']?.['logo']" :ratio="1"
                               :src="props.row['assessment']['organisation']['logo']" color="grey-5" fit="cover" position="0 50%">
                          <template v-slot:loading>
                            <q-spinner-ios size="md"/>
                          </template>
                        </q-img>
                        <div v-else>
                          {{ props.row?.['assessment']?.['organisation']?.['name'].charAt(0) ?? '' }}
                        </div>
                      </q-avatar>
                    </q-item-section>
                    <q-item-section>
                      <q-item-label lines="1">{{ props.row?.['assessment']?.['title'] ?? '' }}</q-item-label>
                      <q-item-label caption lines="1">{{ props.row?.['assessment']?.['organisation']?.['name'] ?? '' }}</q-item-label>
                    </q-item-section>
                  </q-item>
                </q-td>
                <q-td class="text-center">
                  <q-item dense :to="{name: 'Participant', params: {id: props.row.id}}" target="_blank">
                    <q-item-section>
                      <q-item-label lines="1">{{ props.row?.['completedAt'] ? date.formatDate(props.row?.['completedAt'], 'DD/MM/YYYY H:m') : 'UNKNOWN' }}</q-item-label>
                      <q-item-label v-if="props.row?.['completedAt']" caption>
                        <q-chip icon="access_time" dense color="grey-4" size="12px" :label="date.getDateDiff(props.row?.['completedAt'], props.row?.['startedAt'], 'minutes') + ' min'" />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                </q-td>
                <q-td class="text-center">
                  <router-link :to="{name: 'Participant', params: {id: props.row.id}}">
                    <code>{{ props.row?.meta.ip ?? '' }}</code>
                  </router-link>
                </q-td>
                <q-td class="text-center">
                  <router-link :to="{name: 'Participant', params: {id: props.row.id}}" class="items-center">
                    <SatisfactionComponent :satisfaction="Number(props.row['satisfaction'])" size="md" />
                  </router-link>
                </q-td>
                <q-td>
                  <router-link :to="{name: 'Participant', params: {id: props.row.id}}">
                    <p class="ellipsis-2-lines text-caption">{{ props.row?.feedback ?? '' }}</p>
                  </router-link>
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
import {date} from "quasar"
import {api} from "boot/xhr.js"
import SatisfactionComponent from "components/SatisfactionComponent.vue"
import AssessmentsFilter from "components/Filter/AssessmentsFilter.vue"

const columns = [
  {name: 'assessment', label: 'Assessment', field: 'assessment', sortable: true},
  {name: 'completedAt', label: 'Date/Time', field: 'completedAt', sortable: true},
  {name: 'ip', label: 'IP', field: 'ip', sortable: true},
  {name: 'satisfaction', label: 'Satisfaction', field: 'satisfaction', sortable: true},
  {name: 'feedback', label: 'Feedback', field: 'feedback', sortable: true},
]

const loading = ref('')
const submissions = ref([])
const search = ref('')
const filters = ref({
  assessments: [],
})
const pagination = ref({
  page: 0,
  sortBy: 'completedAt',
  descending: true,
  rowsPerPage: 50,
  rowsNumber: 0,
})

const fetchData = (page = pagination.value.page, rowsPerPage = pagination.value.rowsPerPage, sortBy = pagination.value.sortBy, descending = pagination.value.descending) => {
  loading.value = 'getSubmissions'
  api()
      .get('/submissions', {
        params: {
          page,
          rowsPerPage,
          sortBy,
          descending,
          search: search.value,
          assessments: filters.value.assessments?.length ? filters.value.assessments.join(',') : null,
        }
      })
      .then(r => {
        pagination.value.rowsNumber = r.data['total']
        pagination.value.page = r.data['current_page']
        pagination.value.rowsPerPage = r.data['per_page']
        pagination.value.sortBy = sortBy
        pagination.value.descending = descending
        submissions.value = r.data.data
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

watch([search, filters], () => {
  const {rowsPerPage, sortBy, descending} = pagination.value
  fetchData(0, rowsPerPage, sortBy, descending)
}, {immediate: true, deep: true})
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
