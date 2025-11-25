<template>
  <q-card class="q-mb-md bg-grey-2" :class="{'error': !local.text}">
    <q-expansion-item dense expand-icon-toggle class="no-border bg-transparent">
      <template #header>
        <div class="row items-center full-width q-gutter-sm">
          <q-input
            v-model="local.text"
            dense
            borderless
            class="col"
            placeholder="Question"
            :loading="loading === 'updateQuestion' || showCheck"
            @update:model-value="debouncedUpdateQuestion"
          >
            <template v-slot:loading>
              <div class="q-px-md">
                <q-spinner-ios color="grey" size="xs" v-if="loading" />
                <q-icon v-else-if="showCheck" name="check_circle" color="positive" size="xs" class="fade-in"/>
              </div>
            </template>
          </q-input>
        </div>
      </template>

      <div>
        <q-toolbar>
          <q-space />
          <q-btn-group flat push class="q-px-md">
            <q-select
              v-model="local.weight"
              name="weight"
              label="Weight"
              dense
              borderless
              options-cover
              hide-dropdown-icon
              style="width:48px"
              option-label="Weight"
              :options="Array.from({ length: 10 }, (_, i) => i + 1)"
              @update:model-value="updateQuestion"
            />
            <q-separator vertical inset spaced />
            <q-btn round flat color="grey" size="md" icon="content_copy" :loading="loading === 'duplicateQuestion'" @click="duplicateQuestion">
              <q-tooltip>Duplicate</q-tooltip>
            </q-btn>
            <q-btn round flat color="grey" size="md" icon="delete_outline" :loading="loading === 'deleteQuestion'" @click="deleteQuestion">
              <q-tooltip>Delete</q-tooltip>
            </q-btn>
          </q-btn-group>
        </q-toolbar>

        <q-card class="bg-transparent q-ma-md">
          <q-card-section>
            <q-list>
              <q-toolbar class="dense-q-toolbar">
                <div class="text-caption text-bold text-grey">Response Options</div>
                <q-space />
                <q-btn class="q-ml-sm" color="primary" dense flat icon="add" round @click="addOptionDialog = true" />
                <q-dialog v-model="addOptionDialog">
                  <q-card style="min-width: 350px">
                    <q-card-section>
                      <div class="text-h6">Add Response Option</div>
                    </q-card-section>
                    <q-form @submit="createResponseOption">
                      <q-card-section class="q-pt-none">
                        <q-input v-model="newOption.label" label="Option Label"  autofocus filled />
                      </q-card-section>

                      <q-card-actions align="right" class="text-primary">
                        <q-btn flat label="Cancel" v-close-popup />
                        <q-btn label="Add option" color="primary" icon="add" type="submit" />
                      </q-card-actions>
                    </q-form>
                  </q-card>
                </q-dialog>
              </q-toolbar>
              <q-item v-for="opt in local?.responseOptions ?? []" :key="opt.id" tag="label" dense>
                <q-item-section avatar>
                  <q-radio model-value="1" val="" />
                </q-item-section>
                <q-item-section>
                  <q-input
                    v-model="opt.label"
                    dense borderless class="col"
                    placeholder="Option label"
                    :debounce="1500"
                    :loading="loading === `updateResponseOption${opt.id}`"
                    @update:model-value="updateResponseOption(opt)"
                  >
                    <template #append>
                      <label for="score" class="text-caption q-mr-sm">Score: </label>
                      <q-select
                        v-model="opt.score"
                        name="score"
                        for="score"
                        dense
                        borderless
                        options-cover
                        hide-dropdown-icon
                        style="width:36px"
                        options-dense
                        :options="Array.from({ length: 21 }, (_, i) => i - 10)"
                        @update:model-value="updateResponseOption(opt)"
                      />
                    </template>
                    <template v-slot:loading>
                      <div class="q-px-md">
                        <q-spinner-ios color="grey" size="xs" />
                      </div>
                    </template>
                  </q-input>
                </q-item-section>
                <q-item-section side>
                  <q-btn tabindex="-1" dense flat round size="10px" icon="close" :loading="loading === `deleteResponseOption${opt.id}`" @click="deleteResponseOption(opt)"/>
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>
        </q-card>
      </div>
    </q-expansion-item>
  </q-card>
</template>

<script setup>
import {reactive, watch, ref} from 'vue'
import {useQuasar, debounce} from "quasar"
import {api} from '/src/boot/xhr.js'
import CustomDialogComponent from "components/customDialogComponent.vue"

const props = defineProps({
  modelValue: { type: Object, required: true },
  pageId: {type: [String, Number], required: true},
})
const emit = defineEmits(['update:modelValue', 'delete', 'duplicate'])

const $q = useQuasar()
const loading = ref('')
const local = reactive({ id: '', text: '', position: 0, weight: 1, responseOptions: [] })
const showCheck = ref(false)
const addOptionDialog = ref(false)
const newOption = reactive({label: '', score: 0})

const updateQuestion = () => {
  if (!local.text) return
  loading.value = 'updateQuestion'
  api()
    .put(`/questions/${local.id}`, { text: local.text, weight: local.weight })
    .then(r => emit('update:modelValue', r.data))
    .finally(() => {
      loading.value = ''
      triggerCheckIcon()
    })
}
const debouncedUpdateQuestion = debounce(updateQuestion, 1500)

const deleteQuestion = () => {
  $q.dialog({
    component: CustomDialogComponent,
    componentProps: {
      title: 'Are you sure you want to delete this question?',
    }
  }).onOk(() => {
    loading.value = 'deleteQuestion'
    api()
      .delete(`/questions/${local.id}`)
      .then(() => {
        emit('delete')
        $q.notify({type: "positive", message: 'Question deleted successfully'})
      })
      .finally(() => loading.value = '')
  })
}

const duplicateQuestion = () => {
  $q.dialog({
    title: 'Duplicate Question',
    message: 'Are you sure you want to duplicate this question?',
    cancel: true,
    ok: {
      label: 'Yes, Duplicate it',
      color: 'primary',
    }
  }).onOk(() => {
    loading.value = 'duplicateQuestion'
    api()
      .post(`/pages/${props.pageId}/questions`, {
        text: local.text,
        position: (local?.position ?? 0) + 1,
      })
      .then(r => {
        emit('duplicate', r.data)
        $q.notify({type: "positive", message: 'Question duplicated successfully'})
      })
      .finally(() => loading.value = '')
  })
}

const createResponseOption = () => {
  loading.value = 'createResponseOption'
  api()
    .post(`/questions/${local.id}/response-options`, { label: newOption.label })
    .then(r => {
      local.responseOptions.push(r.data)
      addOptionDialog.value = false
      newOption.label = ''
    })
    .finally(() => loading.value = '')
}

const updateResponseOption = opt => {
  const i = local.responseOptions.findIndex(o => o.id === opt.id)
  if (i >= 0 && opt.label) {
    loading.value = `updateResponseOption${opt.id}`
    api()
      .put(`response-options/${opt.id}`, {label: opt.label, score: opt.score})
      .then(r => local.responseOptions.splice(i, 1, r.data))
      .finally(() => loading.value = '')
  }
}

const deleteResponseOption = opt => {
  $q.dialog({
    component: CustomDialogComponent,
    componentProps: {
      title: 'Are you sure you want to delete this option?',
    }
  }).onOk(() => {
    loading.value = `deleteResponseOption${opt.id}`
    api()
      .delete(`/response-options/${opt.id}`)
      .then(() => {
        const i = local.responseOptions.findIndex(o => o.id === opt.id)
        local.responseOptions.splice(i, 1)
        $q.notify({type: "positive", message: 'Option deleted successfully'})
      })
      .finally(() => loading.value = '')
  })
}

const triggerCheckIcon = () => {
  showCheck.value = true
  setTimeout(() => showCheck.value = false, 1500)
}

watch(() => props.modelValue, v => Object.assign(local, v), {immediate: true, deep: true})
</script>

<style scoped lang="scss">
.dense-q-toolbar {
  min-height: 32px !important;
}
.q-card.error {
  border: 1px solid $negative !important;
}
.fade-in {
  animation: fadeInOut 1.55s ease-in-out;
}
@keyframes fadeInOut {
  70% { opacity: 1 !important; transform: scale(1); }
  85% { opacity: 1 !important; transform: scale(1.2); }
  100% { opacity: 0 !important; transform: scale(.7); }
}
</style>
