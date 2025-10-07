<template>
  <q-select
    v-model="selectedId"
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
    :display-value="selectedLabel"
    outlined
    clearable
    hide-dropdown-icon
    label="Organisation"
    popup-content-style="width: 300px !important;max-width: 300px !important"
    @filter="handleFilter"
  >
    <template v-slot:option="scope">
      <q-item v-bind="scope.itemProps">
        <q-item-section avatar>
          <q-avatar color="teal-1" round>
            <q-img v-if="scope.opt?.['mainImage']?.['url']" :ratio="1" :src="scope.opt['mainImage']?.['url']" color="grey-5" fit="cover" position="0 50%">
              <template v-slot:loading>
                <q-spinner-ios size="md"/>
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
  </q-select>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { api } from 'boot/xhr.js'

const props = defineProps({
  modelValue: {
    type: [Number, String, null],
    default: null
  }
})

const emit = defineEmits(['update:modelValue'])

const loading = ref(false)
const organisations = ref([])
const filteredOptions = ref([])

const selectedId = computed({
  get: () => {
    const n = props.modelValue ? Number(props.modelValue) : null
    return Number.isNaN(n) ? null : n
  },
  set: v => emit('update:modelValue', v ?? null)
})

const selectedLabel = computed(() => {
  const id = selectedId.value
  if (id == null) return ''
  return organisations.value.find(t => Number(t.id) === Number(id))?.name ?? `Organisation #${id}`
})

const loadOrganisations = async () => {
  if (organisations.value?.length) return
  loading.value = true
  await api()
    .get('search/organisations/')
    .then(r => {
      organisations.value = r.data
      filteredOptions.value = r.data
    })
    .finally(() => loading.value = false)
}

const handleFilter = (val, update) => {
  if (!organisations.value?.length) {
    loadOrganisations()
  }
  update(() => {
    filteredOptions.value = val === ''
      ? organisations.value
      : organisations.value.filter(t => t.name?.toLowerCase().includes(val.toLowerCase()))
  })
}

watch(() => props.modelValue, v => v && !organisations.value?.length && loadOrganisations(), { immediate: true })
</script>
