<template>
  <q-card flat bordered class="q-mb-md">
    <!-- Header -->
    <q-card-section>
      <q-item>
        <q-item-section>
          <q-item-label class="section-title">
            Pillars
            <q-badge
              v-if="loading === 'update'"
              class="q-ml-xs"
              color="grey-8"
              outline
            >
              <q-spinner size="11px" class="q-mr-xs" />
              Saving
            </q-badge>
          </q-item-label>
        </q-item-section>

        <q-item-section side>
          <q-btn
            outline
            no-caps
            icon="add"
            label="Add pillar"
            @click="openCreateModal"
            :disable="loading === 'create'"
          />
        </q-item-section>
      </q-item>
    </q-card-section>

    <q-separator />

    <!-- Empty state -->
    <q-card-section v-if="assessment.pillars?.length === 0" class="text-grey text-caption">
      No pillars defined for this assessment.
    </q-card-section>

    <!-- Pillars grid -->
    <q-card-section v-else>
      <draggable
        v-model="assessment.pillars"
        item-key="id"
        class="row q-col-gutter-md"
        handle=".drag-handle"
        @end="persistOrder"
      >
        <template #item="{ element }">
          <div class="col-12 col-sm-6 col-md-4">
            <q-card
              bordered
              class="pillar-card cursor-pointer"
              @click="openEditModal(element)"
            >
              <q-card-section class="row items-center no-wrap">
                <div class="col text-weight-medium ellipsis">
                  {{ element.name }}
                </div>

                <q-btn
                  flat
                  round
                  dense
                  icon="drag_indicator"
                  class="drag-handle cursor-move"
                />
              </q-card-section>

              <q-separator />

              <q-card-section class="text-caption text-grey-7">
                {{ element.description || 'No description' }}
              </q-card-section>

              <q-card-actions align="right">
                <q-btn
                  flat
                  dense
                  round
                  icon="delete"
                  color="negative"
                  @click.stop="removePillar(element)"
                />
              </q-card-actions>
            </q-card>
          </div>
        </template>
      </draggable>
    </q-card-section>
  </q-card>

  <!-- Create / Edit Modal -->
  <q-dialog v-model="modal.open" persistent>
    <q-card style="width: 400px; max-width: 90vw">
      <q-card-section class="text-subtitle1">
        {{ modal.mode === 'create' ? 'Add Pillar' : 'Edit Pillar' }}
      </q-card-section>

      <q-card-section class="q-gutter-sm">
        <q-input
          v-model="modal.form.name"
          label="Name"
          autofocus
          filled
        />
        <q-input
          v-model="modal.form.description"
          label="Description"
          type="textarea"
          autogrow
          filled
        />
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Cancel" v-close-popup />
        <q-btn
          color="primary"
          :label="modal.mode === 'create' ? 'Create' : 'Save'"
          @click="submitModal"
          :loading="loading === modal.mode"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, toRefs } from 'vue'
import { useQuasar } from 'quasar'
import draggable from 'vuedraggable'
import { api } from 'boot/xhr.js'

const props = defineProps({
  assessment: { type: Object, required: true },
})

const { assessment } = toRefs(props)
const $q = useQuasar()
const loading = ref('')

/* ---------------- Modal state ---------------- */
const modal = ref({
  open: false,
  mode: 'create', // create | edit
  pillar: null,
  form: {
    name: '',
    description: '',
  },
})

const openCreateModal = () => {
  modal.value = {
    open: true,
    mode: 'create',
    pillar: null,
    form: { name: '', description: '' },
  }
}

const openEditModal = (pillar) => {
  modal.value = {
    open: true,
    mode: 'edit',
    pillar,
    form: {
      name: pillar.name,
      description: pillar.description,
    },
  }
}

/* ---------------- CRUD ---------------- */
const submitModal = async () => {
  if (!modal.value.form.name) return

  if (modal.value.mode === 'create') {
    loading.value = 'create'
    try {
      const { data } = await api().post(
        `/assessments/${assessment.value.id}/pillars`,
        modal.value.form
      )
      assessment.value.pillars.push(data)
      $q.notify({ type: 'positive', message: 'Pillar created.' })
      modal.value.open = false
    } finally {
      loading.value = ''
    }
  } else {
    loading.value = 'update'
    try {
      await api().put(`/pillars/${modal.value.pillar.id}`, modal.value.form)
      Object.assign(modal.value.pillar, modal.value.form)
      $q.notify({ type: 'positive', message: 'Pillar updated.' })
      modal.value.open = false
    } finally {
      loading.value = ''
    }
  }
}

const removePillar = async (pillar) => {
  await api().delete(`/pillars/${pillar.id}`)
  assessment.value.pillars = assessment.value.pillars.filter(p => p.id !== pillar.id)
  $q.notify({ type: 'positive', message: 'Pillar deleted.' })
}

/* ---------------- Ordering ---------------- */
const persistOrder = async () => {
  loading.value = 'update'
  assessment.value.pillars.forEach((p, i) => (p.order = i + 1))

  try {
    await Promise.all(
      assessment.value.pillars.map(p =>
        api().put(`/pillars/${p.id}`, { order: p.order })
      )
    )
  } finally {
    loading.value = ''
  }
}
</script>

<style scoped>
.pillar-card {
  min-height: 150px;
  transition: box-shadow 0.2s ease;
}
.pillar-card:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,.08);
}
</style>
