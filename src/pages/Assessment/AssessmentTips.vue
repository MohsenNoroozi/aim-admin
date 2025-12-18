<template>
  <q-card class="q-mb-md">
    <q-card-section>
      <q-item class="q-pa-none q-mb-md">
        <q-item-section>
          <q-item-label lines="1">
            <span class="section-title">Introduction Tips</span>
            <q-btn :aria-label="'Tips help'" class="text-grey-7" dense flat icon="help_outline" round size="sm">
              <q-tooltip class="text-body2" :delay="200" :hide-delay="200" style="max-width:360px">
                <div class="text-bold q-mb-xs">What are Tips?</div>
                <div class="q-mb-sm">Tips are shown to users on the <b>Introduction</b> page.</div>
                <div class="q-mb-sm">This section is <b>optional</b>. If you don’t add any tips, users won’t see it.</div>
                <div class="text-bold q-mb-xs">Examples</div>
                <ul class="q-pl-md q-my-none">
                  <li>Define a term used in the assessment</li>
                  <li>Explain a scoring rule</li>
                  <li>Give a quick instruction</li>
                </ul>
                <div class="q-mt-sm text-caption text-grey-3">Drag tips to reorder how they appear.</div>
              </q-tooltip>
            </q-btn>
            <q-badge v-if="loading" class="q-ml-xs" color="grey-8" outline>
              <q-spinner class="q-mr-xs" size="11px"/>Saving
            </q-badge>
          </q-item-label>
          <q-item-label caption lines="1">Optional notes shown on the Introduction page — drag to reorder.</q-item-label>
        </q-item-section>
        <q-item-section side>
          <q-btn :disable="!assessment?.id" color="primary" icon="add" label="Add tip" outline @click="openCreate()"/>
        </q-item-section>
      </q-item>

      <div v-if="!assessment?.tips?.length" class="row items-center no-wrap q-pa-md bg-grey-1 text-grey text-body2 rounded-borders">
        <q-icon color="grey" left name="info" size="xs"/>
        No tips yet. This section won’t appear on the Introduction page until you add at least one.
      </div>

      <draggable
        v-else
        v-model="assessment.tips"
        :disabled="loading === 'reorderTips'"
        chosen-class="drag-chosen"
        drag-class="drag-dragging"
        ghost-class="drag-ghost"
        handle=".drag-handle"
        item-key="id"
        @end="reorderTips()"
      >
        <template #item="{ element: tip, index }">
          <q-item class="q-my-xs rounded-borders tip-row" clickable @click="openEdit(tip)">
            <q-item-section avatar class="q-pr-xs" style="min-width:42px">
              <div class="column items-center">
                <q-btn :aria-label="`Drag tip ${index + 1}`" class="drag-handle" dense flat icon="drag_indicator" round/>
              </div>
            </q-item-section>
            <q-item-section>
              <q-item-label class="text-body1 text-medium" lines="1">{{ tip.title || '--' }}</q-item-label>
              <q-item-label caption class="text-grey-7 tip-body-preview" lines="2">
                <div v-html="tip.body ?? ''"></div>
              </q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-btn color="negative" flat icon="delete" round size="12px" @click.stop="confirmDelete(tip)"/>
            </q-item-section>
          </q-item>
        </template>
      </draggable>

      <q-dialog v-model="dialog.open" persistent>
        <q-card style="width: 680px; max-width: 92vw;">
          <q-card-section class="row items-start justify-between">
            <div>
              <div class="text-h6">{{ dialog.mode === 'create' ? 'Add tip' : 'Edit tip' }}</div>
              <div class="text-caption text-grey-7">Keep it short, clear, and user-friendly.</div>
            </div>
            <q-btn v-close-popup dense flat icon="close" round/>
          </q-card-section>
          <q-separator/>
          <q-form @submit="submit">
            <q-card-section class="q-gutter-md">
              <q-input
                v-model="form.title"
                :rules="[v => !!(v && v.trim()) || 'Title is required']"
                autofocus
                counter
                label="Title"
                maxlength="120"
                outlined
              />
              <q-editor
                v-model="form.body"
                :toolbar="[
                      [
                        { label: $q.lang.editor.align, icon: $q.iconSet.editor.align, fixedLabel: true, options: ['left', 'center', 'right', 'justify'] },
                        'unordered', 'ordered', 'outdent', 'indent'
                      ],
                      ['bold', 'italic', 'strike', 'underline', 'subscript', 'superscript'],
                      ['hr', 'link'],
                      [
                        {label: $q.lang.editor.formatting, icon: $q.iconSet.editor.formatting, list: 'no-icons', options: ['p', 'h6', 'h5', 'h4', 'h3', 'h2', 'h1', 'code']},
                        'removeFormat'
                      ],
                    ]"
                height="256px"
                hint="Example: Define a term, explain a scoring rule, or give a quick instruction."
                placeholder="Type your text here"
              />
            </q-card-section>
            <q-separator/>
            <q-card-actions align="right" class="q-pa-md">
              <q-btn v-close-popup flat label="Cancel"/>
              <q-btn
                :disable="!form.title.trim()"
                :label="dialog.mode === 'create' ? 'Create tip' : 'Save changes'"
                :icon="dialog.mode === 'create' ? 'add' : 'save'"
                :loading="loading === 'createTip' || loading === 'updateTip'"
                color="primary"
                type="submit"
                unelevated
              />
            </q-card-actions>
          </q-form>
        </q-card>
      </q-dialog>

      <q-dialog v-model="deleteDialog.open">
        <q-card style="width:520px;max-width:92vw">
          <q-card-section>
            <div class="text-h6">Delete tip?</div>
            <div class="text-body2 text-grey-7 q-mt-xs">
              This will remove <b>{{ deleteDialog.tip?.title || 'this tip' }}</b>.
            </div>
          </q-card-section>
          <q-separator/>
          <q-card-actions align="right" class="q-pa-md">
            <q-btn v-close-popup flat label="Cancel"/>
            <q-btn :loading="loading === 'deleteTip'" color="negative" icon="delete" label="Delete" unelevated @click="deleteTip()"/>
          </q-card-actions>
        </q-card>
      </q-dialog>
    </q-card-section>
  </q-card>
</template>

<script setup>
import {reactive, ref, toRefs} from "vue"
import {useRoute} from "vue-router"
import {useQuasar} from "quasar"
import draggable from "vuedraggable"
import {api} from "boot/xhr.js"

const props = defineProps({
  assessment: {type: Object, required: true}
}), {assessment} = toRefs(props)

const $q = useQuasar()
const route = useRoute()
const loading = ref('')
const dialog = reactive({open: false, mode: 'create', editingId: null})
const deleteDialog = reactive({open: false, tip: null})
const form = reactive({title: '', body: ''})

const openCreate = () => {
  dialog.mode = 'create'
  dialog.editingId = null
  form.title = ''
  form.body = ''
  dialog.open = true
}

const openEdit = tip => {
  dialog.mode = 'edit'
  dialog.editingId = tip.id
  form.title = tip.title ?? ''
  form.body = tip.body ?? ''
  dialog.open = true
}

const confirmDelete = tip => {
  deleteDialog.tip = tip
  deleteDialog.open = true
}

const fetchTips = () => {
  loading.value = 'getTips'
  api()
    .get(`/assessments/${route.params.id}/assessmentTips`)
    .then(r => Object.assign(assessment.value.tips, r?.data ?? []))
    .finally(loading.value = '')
}

const submit = () => {
  if (dialog.mode === 'create') {
    loading.value = 'createTip'
    api()
      .post(`/assessments/${route.params.id}/assessmentTips`, {
        title: form.title.trim(),
        body: (form.body ?? '').trim() || null
      })
      .then(r => {
        (assessment.value.tips ??= []).push(r.data)
        $q.notify({type: 'positive', message: 'Tip created successfully.'})
      })
      .finally(() => {
        loading.value = ''
        dialog.open = false
      })
  } else {
    loading.value = 'updateTip'
    api()
      .put(`assessmentTips/${dialog.editingId}`, {
        title: form.title.trim(),
        body: (form.body ?? '').trim() || null
      })
      .then(r => {
        const i = (assessment.value?.tips ?? []).findIndex(t => t.id === dialog.editingId);
        if (i > -1) assessment.value.tips[i] = r.data
        $q.notify({type: 'positive', message: 'Tip updated successfully.'})
      })
      .finally(() => {
        loading.value = ''
        dialog.open = false
      })
  }
}

const deleteTip = () => {
  loading.value = 'deleteTip'
  api()
    .delete(`assessmentTips/${deleteDialog.tip.id}`)
    .then(() => {
      const i = (assessment.value?.tips ?? []).findIndex(t => t.id === deleteDialog.tip.id);
      (assessment.value?.tips ?? []).value.splice(i, 1)
      deleteDialog.open = false
      deleteDialog.tip = null
      $q.notify({type: 'positive', message: 'Tip deleted successfully.'})
    })
    .finally(() => loading.value = '')
}

const reorderTips = () => {
  const ids = (assessment.value?.tips ?? []).map(t => t.id).filter(Boolean)
  if (!ids.length || ids.length !== (assessment.value?.tips ?? []).length) return

  loading.value = 'reorderTips'
  api()
    .put(`/assessments/${route.params.id}/reorder-tips`, {ids})
    .then(r => {
      Object.assign(assessment.value.tips, r?.data ?? [])
      $q.notify({type: 'positive', message: 'Order saved successfully.'})
    })
    .catch(() => fetchTips()) /* best-effort: refresh from server to avoid mismatch */
    .finally(() => loading.value = '')
}
</script>

<style scoped>
.tip-row {
  border: 1px solid rgba(0, 0, 0, 0.06);
  background: white;
}

.tip-body-preview {
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.drag-handle {
  cursor: grab;
}

.drag-chosen .drag-handle,
.drag-dragging .drag-handle {
  cursor: grabbing;
}

.drag-ghost {
  opacity: 0.6;
}
</style>
