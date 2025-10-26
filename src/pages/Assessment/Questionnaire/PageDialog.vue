<template>
  <q-dialog v-model="model">
    <q-card style="min-width:30vw;max-width:400px">
      <q-card-section class="text-h6">Update Page</q-card-section>

      <q-form @submit.prevent="submit">
        <q-card-section class="q-gutter-md">
          <q-input v-model="page.title" autofocus filled label="Title"/>
          <q-input v-model="page.description" autogrow filled label="Description" type="textarea"/>
          <q-toggle v-model="page.isActive" filled label="Is Active" name="isActive"/>
        </q-card-section>

        <q-card-actions>
          <q-btn :loading="loading === 'deletePage'" color="negative" label="Delete" outline icon="delete" @click="confirmPageDelete"/>
          <q-space/>
          <q-btn v-close-popup flat label="Cancel"/>
          <q-btn :loading="loading === 'updatePage'" color="primary" label="Save" icon="save" type="submit"/>
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import {computed, reactive, ref, watch} from 'vue'
import {api} from "boot/xhr.js";
import {useQuasar} from "quasar";
import CustomDialogComponent from "components/customDialogComponent.vue"

const props = defineProps({
  modelValue: {type: Boolean, default: false},
  initialPage: {type: Object, required: true}
})
const emit = defineEmits(['update:modelValue', 'save', 'delete'])

const $q = useQuasar()
const loading = ref('')
const page = reactive({id: '', title: '', description: '', isActive: true})

const model = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

watch(() => props.initialPage, v => Object.assign(page, v), {immediate: true})

function submit() {
  loading.value = 'updatePage'
  api()
    .put(`/pages/${page.id}`, page)
    .then(r => {
      $q.notify({type: "positive", message: 'Page updated successfully'})
      emit('save', r.data)
      model.value = false
    })
    .finally(() => loading.value = '')
}

const confirmPageDelete = () => {
  $q.dialog({
    component: CustomDialogComponent,
    componentProps: {
      title: `Are you sure you want to delete this page?`,
    }
  }).onOk(() => {
    loading.value = 'deletePage'
    api()
      .delete(`/pages/${page.id}`)
      .then(() => {
        $q.notify({type: "positive", message: 'Page deleted successfully'})
        emit('delete', page)
        model.value = false
      })
      .finally(() => loading.value = '')
  })
}
</script>
