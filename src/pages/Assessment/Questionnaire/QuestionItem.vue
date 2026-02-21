<template>
  <q-card class="q-mb-md bg-grey-2" :class="{'error': !local.text}">
    <q-expansion-item dense expand-icon-toggle class="no-border bg-transparent" v-model="isOpen">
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
          <q-toggle
              v-model="local.isScore"
              label="Included in score"
              checked-icon="check"
              unchecked-icon="clear"
              @update:model-value="updateQuestion"
          />
          <q-space/>
          <q-btn-group flat push class="q-px-md">
            <template v-if="local.isScore">
              <q-chip class="q-ma-none q-pa-none q-px-md" size="lg" clickable style="background-color: rgba(0, 0, 0, 0.05) !important;">
                <div class="relative-position">
                  <div class="q-field__label absolute" style="font-size:14px;transform:translateY(-30%) scale(0.75);top:10px">Maturity</div>
                  <div style="padding: 14px 0 2px;font-size:14px;min-width:48px">
                    <template v-if="local?.maturityThreshold && local.maturityLevel?.name">
                      {{ numberFormat(local.maturityThreshold, 2) }}<span class="text-grey q-px-sm">|</span>{{ local.maturityLevel?.name }}
                    </template>
                    <div v-else class="text-grey">Not Set</div>
                  </div>
                </div>
                <q-popup-edit :model-value="local.maturityThreshold" fit cover transition-hide="scale" transition-show="scale" style="width:300px;max-width:90vw" @show="proxyMaturity.threshold = local.maturityThreshold; proxyMaturity.level = local.maturityLevel">
                  <q-input
                      v-model="proxyMaturity.threshold"
                      label="Maturity Threshold"
                      filled flat dense
                      class="q-mb-sm"
                      clearable
                      type="number"
                      :min="0"
                      :max="5"
                      :step="0.01"
                      autofocus
                  />
                  <MaturityLevelFilter
                      v-model="proxyMaturity.level"
                      label="Maturity Level"
                      :assessment-id="assessmentId"
                      filled flat dense
                      class="q-mb-sm"
                  />
                  <q-banner rounded dense  class="text-caption q-mb-md">
                    If the score is below
                    <q-chip dense color="grey" text-color="white" :label="proxyMaturity.threshold ? numberFormat(proxyMaturity.threshold, 2) : '' " style="min-width:38px" />
                    hold back at
                    <q-chip dense color="grey" text-color="white" :label="proxyMaturity.level?.name ?? ''" class="ellipsis" style="min-width:76px;max-width:120px" />
                  </q-banner>
                  <div class="text-right">
                    <q-btn label="Cancel" rounded dense flat padding="2px 12px" v-close-popup />
                    <q-btn label="Save" icon="save" color="primary" rounded dense padding="2px 12px" :loading="loading === 'updateQuestion'" v-close-popup @click="updateQuestionMaturity" />
                  </div>
                </q-popup-edit>
              </q-chip>
              <q-separator vertical inset spaced />
            </template>
            <q-input
                v-model="local.label"
                label="Label"
                name="label"
                dense
                filled
                square
                style="width:110px"
                @update:model-value="debouncedUpdateQuestion"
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
                  <q-card style="min-width:350px">
                    <q-card-section>
                      <div class="text-h6">Add Response Option</div>
                    </q-card-section>
                    <q-form @submit="createResponseOption">
                      <q-card-section class="q-pt-none">
                        <q-input ref="newOptionLabelField" v-model="newOption.label" label="Option Label" filled bottom-slots autofocus />
                        <q-select
                            v-if="local.isScore"
                            v-model="newOption.score"
                            name="score"
                            label="Score"
                            options-cover
                            filled
                            :options="Array.from({ length: 5 }, (_, i) => i)"
                        />
                      </q-card-section>

                      <q-card-actions align="right" class="text-primary">
                        <q-btn flat label="Cancel" v-close-popup />
                        <q-btn label="Add option" color="primary" icon="add" type="submit" :disable="!newOption.label" />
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
                      <q-select
                          v-if="local.isScore"
                        v-model="opt.score"
                        name="score"
                        dense
                        borderless
                        options-cover
                        hide-dropdown-icon
                        style="width:64px"
                        options-dense
                        :options="Array.from({ length: 5 }, (_, i) => i)"
                        @update:model-value="updateResponseOption(opt)"
                      >
                        <template v-slot:prepend>
                          <label class="text-caption">Score:</label>
                        </template>
                      </q-select>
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
import {ref, reactive, watch} from 'vue'
import {useQuasar, debounce} from "quasar"
import {api} from '/src/boot/xhr.js'
import {numberFormat} from "boot/helper.js"
import MaturityLevelFilter from "components/Filter/MaturityLevelFilter.vue"
import CustomDialogComponent from "components/customDialogComponent.vue"

const props = defineProps({
  modelValue: { type: Object, required: true },
  pageId: {type: [String, Number], required: true},
  assessmentId: {type: [String, Number], required: true},
  opened: Boolean
})
const emit = defineEmits(['update:modelValue', 'delete', 'duplicate'])

const $q = useQuasar()
const loading = ref('')
const local = reactive({ id: '', text: '', label: '', position: 0, isScore: true, maturityThreshold: null, maturityLevel: null, responseOptions: [] })
const proxyMaturity = reactive({ threshold: '', pillar: {id: null, name: ''} })
const showCheck = ref(false)
const addOptionDialog = ref(false)
const newOption = reactive({label: '', score: 0})
const newOptionLabelField = ref(null)
const isOpen = ref(false)

const updateQuestion = () => {
  if (!local.text) return
  loading.value = 'updateQuestion'
  api()
    .put(`/questions/${local.id}`, {
      text: local.text,
      label: local.label,
      isScore: local.isScore,
      maturityThreshold: local?.maturityThreshold ?? null,
      maturityLevelId: local?.maturityLevel?.['id'] ?? null,
    })
    .then(r => emit('update:modelValue', r.data))
    .finally(() => {
      loading.value = ''
      triggerCheckIcon()
    })
}

const debouncedUpdateQuestion = debounce(updateQuestion, 1500)

const updateQuestionMaturity = () => {
  local.maturityThreshold = proxyMaturity.threshold
  local.maturityLevel = proxyMaturity.level
  updateQuestion()
}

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
      .post(`/questions/${local.id}/duplicate`)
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
    .post(`/questions/${local.id}/response-options`, { label: newOption.label, score: newOption.score })
    .then(r => {
      local.responseOptions.push(r.data)
      const score = Number(r.data?.score)
      newOption.score = (score < 4) ? (score + 1) : 0
      newOption.label = ''
      if (local?.responseOptions.length > 4) {
        addOptionDialog.value = false
      } else {
        newOptionLabelField.value?.focus()
        newOptionLabelField.value?.select()
      }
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

watch(() => props.opened, v => v && (isOpen.value = true), { immediate: true })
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
