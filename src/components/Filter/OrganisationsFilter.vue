<template>
  <q-select
    v-model="selectedIds"
    :options="filteredOptions"
    :loading="loading"
    use-input
    hide-selected
    input-debounce="0"
    :option-value="opt => Number(opt.id)"
    option-label="name"
    emit-value
    map-options
    outlined
    use-chips
    multiple
    clearable
    label="Organisations"
    hide-dropdown-icon
    popup-content-style="width:300px;max-width:300px;min-width:300px"
    @filter="handleFilter"
  >
    <template v-slot:option="scope">
      <q-item v-bind="scope.itemProps">
        <q-item-section avatar>
          <q-avatar color="teal-1" round>
            <q-img v-if="scope.opt?.['mainImage']?.['url']" :ratio="1" :src="scope.opt['mainImage']?.['url']" color="grey-5" fit="cover" position="0 50%">
              <template v-slot:loading>
                <q-spinner-ios size="xs"/>
              </template>
            </q-img>
            <div v-else>
              {{ scope.opt?.name.charAt(0) ?? '' }}
            </div>
          </q-avatar>
        </q-item-section>
        <q-item-section>
          <q-item-label lines="1">{{ scope.opt.name }}</q-item-label>
        </q-item-section>
      </q-item>
    </template>
    <template v-slot:no-option>
      <div class="q-pa-md text-grey text-center"> -- no data --</div>
    </template>
    <template v-slot:label v-if="selectedIds?.length">
      Organisations
      <q-chip v-if="selectedIds.length === 1" dense square outline color="primary" :ripple="false">
        <div class="text-caption ellipsis" style="width: 72px">{{ resolvedFirstNames[0] || '1 selected' }}</div>
      </q-chip>
      <q-chip v-else dense square color="primary" text-color="white" :ripple="false">
        <q-tooltip delay="500" max-height="68px" class="overflow-hidden">
          <div v-for="v in resolvedFirstNames" :key="v">{{ v }}</div>
        </q-tooltip>
        <span><b>{{ selectedIds.length }}</b> <span class="text-caption">selected</span></span>
      </q-chip>
    </template>
  </q-select>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { api } from 'boot/xhr.js'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  }
})
const emit = defineEmits(['update:modelValue'])

const loading = ref(false)
const organisations = ref([])
const filteredOptions = ref([])

const selectedIds = computed({
  get: () => (Array.isArray(props.modelValue) ? props.modelValue.map(v => Number(v)) : []),
  set: v => emit('update:modelValue', v)
})

const resolvedFirstNames = computed(() => {
  if (!selectedIds.value?.length) return ''
  const found = organisations.value.filter(s => selectedIds.value.includes(s.id))
  return (found ?? []).map(s => s?.name)
})

const loadOrganisations = () => {
  if (organisations.value?.length) return
  loading.value = true
  api()
    .get('search/organisations/')
    .then(r => {
      organisations.value = r.data
      filteredOptions.value = r.data
    })
    .finally(() => loading.value = false)
}

const handleFilter = (v, update) => {
  if (!organisations.value?.length) {
    loadOrganisations()
  }
  update(() => {
    filteredOptions.value = v === ''
      ? organisations.value
      : organisations.value.filter(s => s.name?.toLowerCase().includes(v.toLowerCase()))
  })
}

watch(() => props.modelValue, v => {
  if (Array.isArray(v) && v.length) loadOrganisations()
}, {immediate: true})
</script>

<style lang="scss" scoped>
:deep(.q-field__inner) {
  width: 224px !important;
  .q-field__control {
    height: 48px !important;
  }
  .q-field__label.no-pointer-events {
    pointer-events: auto !important; // allow hovering the label
  }
}
</style>
