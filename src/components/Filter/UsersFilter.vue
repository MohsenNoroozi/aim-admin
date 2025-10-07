<template>
  <q-select
    v-model="selectedUsers"
    :input-debounce="0"
    :label="label"
    :loading="loading"
    :option-label="optLabel"
    :option-value="optValue"
    :options="filteredOptions"
    borderless
    clearable
    hide-dropdown-icon
    multiple
    use-chips
    @filter="handleFilter"
  >
    <template v-slot:option="scope">
      <q-item v-bind="scope.itemProps">
        <q-item-section avatar>
          <q-avatar color="teal-1" round size="56px">
            <q-img v-if="scope.opt?.['avatar']" :ratio="1" :src="scope.opt['avatar']" color="grey-5" fit="cover" position="0 50%">
              <template v-slot:loading>
                <q-spinner-ios size="md"/>
              </template>
              <template v-slot:error>
                <q-img alt="" class="text-teal-5" src="/images/users.svg"/>
              </template>
            </q-img>
            <div v-else>{{ scope.opt?.name.charAt(0) ?? '' }}</div>
          </q-avatar>
        </q-item-section>
        <q-item-section>
          <q-item-label>{{ scope.opt.name }}</q-item-label>
          <q-item-label caption>{{ scope.opt.email }}</q-item-label>
        </q-item-section>
      </q-item>
    </template>
  </q-select>
</template>

<script setup>
import {ref, computed} from 'vue'
import {api} from 'boot/xhr.js'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  },
  label: {
    type: String,
    default: 'Users'
  }
})

const emit = defineEmits(['update:modelValue'])

const selectedUsers = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const users = ref([])
const filterText = ref('')
const loading = ref(false)

const optLabel = opt => opt?.name || ''
const optValue = opt => opt?.id || null

const filteredOptions = computed(() =>
  users.value.filter(s => s.name.toLowerCase().includes(filterText.value.toLowerCase()))
)

const handleFilter = (val, update) => {
  filterText.value = val
  if (users.value.length === 0) {
    loading.value = true
    api().get('search/users/')
      .then(r => users.value = r.data)
      .finally(() => {
        loading.value = false
        update()
      })
  } else {
    update()
  }
}
</script>
