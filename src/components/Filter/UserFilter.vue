<template>
  <q-select
    v-model="selectedUsers"
    :loading="loading"
    :input-debounce="0"
    :options="filteredOptions"
    :outlined="!filled"
    :filled="filled"
    label="User"
    clearable
    :dense="dense"
    hide-dropdown-icon
    @filter="handleFilter"
  >
    <template v-slot:append>
      <q-btn round flat icon="add" @click="emit('createUser')" />
    </template>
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
    <template v-slot:selected>
      <q-item dense v-if="modelValue && !!modelValue?.['id']">
        <q-item-section avatar>
          <q-avatar color="teal-1" round size="56px">
            <q-img v-if="modelValue?.['avatar']" :ratio="1" :src="modelValue['avatar']" color="grey-5" fit="contain" position="0 50%">
              <template v-slot:loading>
                <q-spinner-ios size="md"/>
              </template>
              <template v-slot:error>
                <q-img alt="" class="text-teal-5" src="/images/users.svg"/>
              </template>
            </q-img>
            <div v-else>{{ modelValue?.['name']?.charAt(0) ?? '' }}</div>
          </q-avatar>
        </q-item-section>
        <q-item-section>
          <q-item-label>{{ modelValue?.['name'] ?? '' }}</q-item-label>
          <q-item-label caption>{{ modelValue?.['email'] ?? '' }}</q-item-label>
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
    type: Object,
    default: () => ({id: '', name: '', email: '', avatar: ''})
  },
  dense: {
    type: Boolean,
    default: false
  },
  filled: {
    type: Boolean,
    default: true
  },
})

const emit = defineEmits(['update:modelValue', 'createUser'])

const selectedUsers = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const users = ref([])
const filterText = ref('')
const loading = ref(false)

const filteredOptions = computed(() =>
  users.value.filter(u => u.name.toLowerCase().includes(filterText.value.toLowerCase()) || u?.['email'].toLowerCase().includes(filterText.value.toLowerCase()))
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

const resetUsers = () => users.value = []
defineExpose({resetUsers})
</script>

<style lang="scss" scoped>
:deep(.q-field__inner) {
  .q-field__native {
    min-height: 64px !important;
  }
}
</style>
