<template>
  <q-dialog v-model="model">
    <q-card style="min-width: 640px; max-width: 95vw;">
      <q-card-section class="text-h6">
        {{ mode === 'create' ? 'Create question' : 'Edit question' }}
      </q-card-section>

      <q-form @submit.prevent="submit">
        <q-card-section class="q-gutter-md">
          <q-input
            v-model="question.text"
            label="Question text"
            type="textarea"
            autogrow
            filled
            :rules="[v => !!(v && v.trim()) || 'Question text is required']"
          />

          <div class="row items-center">
            <div class="text-subtitle2">Response options</div>
            <q-space />
            <q-btn dense color="primary" icon="add" label="Add Option" @click="addOption" />
          </div>

          <q-list bordered separator class="rounded-borders">
            <template v-if="question.response_options.length">
              <q-item v-for="(opt, i) in question.response_options" :key="opt.id">
                <q-item-section>
                  <q-input
                    v-model="opt.label"
                    dense
                    standout
                    placeholder="Option label"
                    :rules="[v => !!(v && v.trim()) || 'Required']"
                  />
                </q-item-section>
                <q-item-section side>
                  <q-btn flat dense round icon="drag_indicator" class="cursor-not-allowed" disable />
                </q-item-section>
                <q-item-section side>
                  <q-btn flat dense round icon="delete" color="negative" @click="removeOption(i)" />
                </q-item-section>
              </q-item>
            </template>
            <template v-else>
              <div class="q-pa-md text-grey">No options. Add some if this is a multiple-choice item.</div>
            </template>
          </q-list>

          <div class="text-caption text-grey q-mt-sm">
            Leave response options empty for open-ended questions.
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" v-close-popup />
          <q-btn color="primary" type="submit" :label="mode === 'create' ? 'Create' : 'Save'" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, reactive, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  initialQuestion: {
    type: Object,
    default: () => ({ id: '', text: '', response_options: [] })
  },
  mode: { type: String, default: 'create' } // 'create' | 'edit'
})
const emit = defineEmits(['update:modelValue', 'save'])

const model = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const question = reactive({ id: '', text: '', response_options: [] })

watch(() => props.initialQuestion, (val) => {
  const q = val || { id: '', text: '', response_options: [] }
  question.id = q.id
  question.text = q.text || ''
  question.response_options = (q.response_options || []).map(o => ({ id: o.id, label: o.label || '' }))
}, { immediate: true })

function uid(prefix = '') {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

function addOption () {
  question.response_options.push({ id: uid('opt_'), label: '' })
}

function removeOption (idx) {
  question.response_options.splice(idx, 1)
}

function submit () {
  if (!question.text?.trim()) return
  // Trim labels & drop empties
  const cleaned = (question.response_options || [])
    .map(o => ({ ...o, label: (o.label || '').trim() }))
    .filter(o => !!o.label)

  emit('save', {
    id: question.id,
    text: question.text.trim(),
    response_options: cleaned
  }, props.mode)

  model.value = false
}
</script>
