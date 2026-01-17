<template>
  <q-select
    v-model="selectedIds"
    :options="options"
    :loading="loading"
    :input-debounce="300"
    use-input
    hide-selected
    :option-value="opt => Number(opt.id)"
    option-label="title"
    emit-value
    map-options
    outlined
    use-chips
    multiple
    clearable
    dense
    hide-dropdown-icon
    label="Assessments"
    popup-content-style="width:300px;max-width:300px;min-width:300px"
    @filter="handleFilter"
  >
    <template v-slot:option="scope">
      <q-item v-bind="scope.itemProps">
        <q-item-section avatar>
          <q-avatar color="teal-1" round>
            <q-img v-if="scope.opt?.['organisation']?.['logo']" :ratio="1" :src="scope.opt['organisation']?.['logo']" color="grey-5" fit="cover" position="0 50%">
              <template v-slot:loading>
                <q-spinner-ios size="xs"/>
              </template>
            </q-img>
            <div v-else>
              {{ scope.opt?.title.charAt(0) ?? '' }}
            </div>
          </q-avatar>
        </q-item-section>
        <q-item-section>
          <q-item-label lines="1">{{ scope.opt.title }}</q-item-label>
          <q-item-label caption lines="1">{{ scope.opt?.organisation?.name ?? '' }}</q-item-label>
        </q-item-section>
      </q-item>
    </template>
    <template v-slot:no-option>
      <div class="q-pa-md text-grey text-center"> -- no data --</div>
    </template>
    <template v-slot:label v-if="selectedIds?.length">
      Assessments
      <q-chip v-if="selectedIds.length === 1" dense square outline color="primary" :ripple="false">
        <div class="text-caption ellipsis" style="width:92px">{{ resolvedFirstTitles[0] || '1 selected' }}</div>
      </q-chip>
      <q-chip v-else dense square color="primary" text-color="white" :ripple="false">
        <q-tooltip :delay="500" max-height="68px" class="overflow-hidden">
          <div v-for="v in resolvedFirstTitles" :key="v">{{ v }}</div>
        </q-tooltip>
        <span><b>{{ selectedIds.length }}</b> <span class="text-caption">selected</span></span>
      </q-chip>
    </template>
  </q-select>
</template>

<script setup>
import {ref, computed, watch} from 'vue'
import {api} from 'boot/xhr.js'

const props = defineProps({
  modelValue: {type: Array, default: () => []},
  organisationIds: {type: Array, default: () => []},
})
const emit = defineEmits(['update:modelValue'])

const loading = ref(false)
const assessments = ref([])
const filteredOptions = ref([])

const options = computed(() => {
  let result = filteredOptions.value
  if (props.organisationIds.length > 0) {
    const organisationIdSet = new Set(props.organisationIds)
    result = result.filter(t => organisationIdSet.has(t.organisation?.id))
  }
  return result
})

const selectedIds = computed({
  get: () => (Array.isArray(props.modelValue) ? props.modelValue.map(v => Number(v)) : []),
  set: v => emit('update:modelValue', v)
})

const resolvedFirstTitles = computed(() => {
  if (!selectedIds.value?.length) return ''
  const found = assessments.value.filter(v => selectedIds.value.includes(v.id))
  return (found ?? []).map(v => v?.title)
})

const loadAssessments = () => {
  if (assessments.value?.length) return
  loading.value = true
  api()
      .get('search/assessments/')
      .then(r => {
        assessments.value = r.data
        filteredOptions.value = r.data
      })
      .finally(() => loading.value = false)
}

const handleFilter = (v, update) => {
  if (!assessments.value?.length) {
    loadAssessments()
  }
  update(() => {
    const key = v.toLowerCase();
    filteredOptions.value = key === ''
        ? assessments.value
        : (assessments.value ?? []).filter(a => a?.title?.toLowerCase().includes(key) || a?.organisation?.name?.toLowerCase().includes(key))
  })
}

watch(() => props.modelValue, v => {
  if (Array.isArray(v) && v.length) loadAssessments()
}, {immediate: true})

watch(() => props.organisationIds, (newOrganisationIds, oldOrganisationIds) => {
  if (newOrganisationIds.length === 0 || assessments.value.length === 0 || JSON.stringify(newOrganisationIds) === JSON.stringify(oldOrganisationIds)) return
  // When organisationIds change, filter out any selected assessments that are no longer allowed
  const allowedOrganisationIds = new Set(newOrganisationIds)
  const filteredSelectedIds = selectedIds.value.filter(id => {
    const assessment = assessments.value.find(t => Number(t.id) === Number(id))
    return assessment && allowedOrganisationIds.has(assessment.organisation?.id)
  })

  if (filteredSelectedIds.length !== selectedIds.value.length) {
    emit('update:modelValue', filteredSelectedIds)
  }
}, {deep: true})
</script>

<style lang="scss" scoped>
:deep(.q-field__inner) {
  width: 256px !important;
  .q-field__control {
    height: 48px !important;
  }
}
</style>
