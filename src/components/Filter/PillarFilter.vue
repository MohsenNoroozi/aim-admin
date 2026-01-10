<template>
  <q-select
    v-model="selectedPillar"
    :options="pillars"
    :option-value="opt => Number(opt.id)"
    :option-label="opt => opt?.name || ''"
    :loading="loading"
    :input-debounce="0"
    outlined
    clearable
    hide-dropdown-icon
    label="Pillar"
    popup-content-style="width:300px!important;max-width:300px!important"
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
      <div class="q-pa-md text-grey text-center">-- no data --</div>
    </template>
  </q-select>
</template>

<script setup>
import { ref, computed } from 'vue'
import { api } from 'boot/xhr.js'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({id: '', name: '', color: ''})
  },
  assessmentId: {
    type: [Number, String, null],
    required: true
  }
})

const emit = defineEmits(['update:modelValue'])

const loading = ref(false)
const pillars = ref([])

const selectedPillar = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v ?? null)
})

const handleFilter = (v, update) => {
  if (!pillars.value?.length) {
    loading.value = true
    api()
        .get(`search/pillars/${props.assessmentId ?? ''}`)
        .then(r => {
          pillars.value = r.data
          update()
        })
        .finally(() => loading.value = false)
  } else update()
}
</script>
