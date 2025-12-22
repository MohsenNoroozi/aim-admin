<template>
  <q-select
    v-model="selectedPillar"
    :options="filteredOptions"
    :loading="loading"
    use-input
    hide-selected
    fill-input
    input-debounce="0"
    :option-value="opt => Number(opt.id)"
    option-label="name"
    emit-value
    map-options
    display-value="name"
    outlined
    clearable
    hide-dropdown-icon
    label="Pillar"
    popup-content-style="width: 300px !important;max-width: 300px !important"
    @filter="handleFilter"
  >
    <template v-slot:option="scope">
      <q-item v-bind="scope.itemProps">
        <q-item-section avatar>
          <q-avatar color="teal-1" round>
            <q-img v-if="scope.opt?.['logo']" :ratio="1" :src="scope.opt['logo']" color="grey-5" fit="cover" position="0 50%">
              <template v-slot:loading>
                <q-spinner-ios size="md"/>
              </template>
            </q-img>
            <div v-else>{{ scope.opt?.name.charAt(0) ?? '' }}</div>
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
  </q-select>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { api } from 'boot/xhr.js'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({id: '', name: '', color: ''})
  },
  assessmentId: {
    type: [Number, String, null],
    default: null
  }
})

const emit = defineEmits(['update:modelValue'])

const loading = ref(false)
const pillars = ref([])
const filteredOptions = ref([])

const selectedPillar = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v ?? null)
})

const loadPillars = async () => {
  if (pillars.value?.length) return
  loading.value = true
  await api()
    .get(`search/pillars/${props.assessmentId ?? ''}`)
    .then(r => {
      pillars.value = r.data
      filteredOptions.value = r.data
    })
    .finally(() => loading.value = false)
}

const handleFilter = (val, update) => {
  if (!pillars.value?.length) {
    loadPillars()
  }
  update(() => {
    filteredOptions.value = val === ''
      ? pillars.value
      : pillars.value.filter(t => t.name?.toLowerCase().includes(val.toLowerCase()))
  })
}

watch(() => props.modelValue, v => v && !pillars.value?.length && loadPillars(), { immediate: true })
</script>
