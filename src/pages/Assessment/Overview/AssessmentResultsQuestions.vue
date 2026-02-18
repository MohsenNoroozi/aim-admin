<template>
  <q-card>
    <q-card-section>
      <div class="text-subtitle1 text-bold">Results by Pillar</div>
    </q-card-section>
    <q-separator spaced/>
    <div class="q-px-md q-px-sm-lg q-px-md-xl">
      <q-tabs v-model="activePage" outside-arrows mobile-arrows active-color="primary" indicator-color="primary" no-caps stretch align="left" active-class="text-primary">
        <q-tab v-for="page in pillarPages" :key="page.id" :name="page.id" class="text-bold">
          {{ page.title ?? page?.pillar?.name ?? '' }}
        </q-tab>
      </q-tabs>
    </div>

    <q-tab-panels v-model="activePage" animated>
      <q-tab-panel v-for="page in pillarPages" :key="page.id" :name="page.id">
        <q-table class="table-fixed"
            :rows="page?.questions || []"
            :columns="questionColumns"
            row-key="id"
            flat
            separator="horizontal"
            hide-pagination
            wrap-cells
            :pagination="{ rowsPerPage: 0 }"
        >
          <template #body="props">
            <q-tr>
              <q-td class="text-center" style="min-width:60px">
                {{ props.row?.['questionNumber'] }}
              </q-td>
              <q-td>
                <div class="ellipsis-2-lines">{{ props.row.text }}</div>
              </q-td>
              <q-td class="text-center" style="min-width:99px">
                <div class="text-subtitle2 text-bold">
                  {{ numberFormat(props.row?.['avgScore'] ?? 0, 2) }}
                </div>
              </q-td>
              <q-td class="text-center">
                <q-chip text-color="white" dense :style="{'backgroundColor': (props.row?.maturityLevel?.color || getMaturityLevel(props.row?.['avgScore'] ?? 0)?.color || '#9e9e9e')}">
                  {{ getMaturityLevel(props.row?.['avgScore'] ?? 0)?.name ?? '' }}
                  <span v-if="props.row?.maturityLevel?.name"><span class="q-mx-xs">&#8594;</span>{{ props.row.maturityLevel.name }}</span>
                </q-chip>
              </q-td>
              <q-td>
                <div class="text-caption text-grey ellipsis-2-lines">
                  {{ props.row?.['avgResponseOption']?.['label'] ?? '' }}
                </div>
              </q-td>
            </q-tr>
          </template>
        </q-table>
      </q-tab-panel>
    </q-tab-panels>
  </q-card>
</template>

<script setup>
import {computed, inject, onMounted, ref, watch} from 'vue'
import {useRoute} from "vue-router"
import {api} from "boot/xhr.js"
import {numberFormat} from "boot/helper.js"

const route = useRoute()
const loading = ref(false)
const activePage = ref(null)
const pages = ref([])

const questionColumns = [
  {name: 'questionNumber', label: '#', field: 'questionNumber', align: 'center', sortable: true},
  {name: 'text', label: 'Question', field: 'text', align: 'left', sortable: true},
  {name: 'score', label: 'Score', field: 'avgScore', align: 'center', sortable: true},
  {name: 'maturity', label: 'Maturity Level', field: row => row?.maturityLevel?.name, align: 'center', sortable: true},
  {name: 'avgResponseOption', label: 'Description', field: row => row?.['avgResponseOption']?.label, align: 'left', sortable: true}
]

const getMaturityLevel = inject('getMaturityLevel')

const pillarPages = computed(() => pages.value.filter(p => !!p.pillar))

watch(() => pillarPages.value, v => activePage.value = v?.[0]?.id ?? null, {immediate: true})

onMounted(() => {
  loading.value = true
  api()
      .get(`/assessments/${route.params?.id}/pages`)
      .then(r => pages.value = r?.data)
      .finally(() => loading.value = false)
})
</script>

<style lang="scss" scoped>

</style>