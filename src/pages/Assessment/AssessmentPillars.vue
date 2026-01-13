<template>
  <q-card flat bordered class="q-mb-md">
    <q-card-section>
      <q-item>
        <q-item-section>
          <q-item-label class="section-title">
            Pillars
            <q-badge v-if="loading === 'update'" class="q-ml-xs" color="grey-8" outline>
              <q-spinner size="11px" class="q-mr-xs"/>Saving
            </q-badge>
          </q-item-label>
        </q-item-section>
        <q-item-section side>
          <q-btn outline no-caps icon="add" label="Add pillar" @click="openCreateModal"/>
        </q-item-section>
      </q-item>
    </q-card-section>
    <q-card-section class="q-pt-none">
      <draggable v-if="assessment.pillars?.length" v-model="assessment.pillars" item-key="id" class="row q-col-gutter-md" handle=".drag-handle" @end="persistOrder">
        <template #item="{ element }">
          <div class="col-12 col-sm-6 col-md-4">
            <q-card bordered class="pillar-card" @click="openEditModal(element)">
              <q-card-section class="row items-center no-wrap">
                <div class="col text-weight-medium ellipsis">{{ element.name }}</div>
                <q-btn flat round dense icon="drag_indicator" class="drag-handle cursor-move"/>
              </q-card-section>
              <q-separator/>
              <q-card-section class="text-caption text-grey-7">
                {{ element.description || 'No description' }}
              </q-card-section>
              <q-card-actions align="right">
                <q-btn flat dense round icon="delete" color="negative" @click.stop="deletePillar(element.id)" :loading="loading === `deletePillar-${element.id}`"/>
              </q-card-actions>
            </q-card>
          </div>
        </template>
      </draggable>
      <div v-else class="text-grey text-caption">No pillars defined for this assessment.</div>
    </q-card-section>
  </q-card>

  <q-dialog v-model="modal.open" persistent>
    <q-card style="width:400px;max-width:90vw">
      <q-card-section>
        <div class="text-h6">{{ modal.mode === 'create' ? 'Add Pillar' : 'Edit Pillar' }}</div>
      </q-card-section>
      <q-card-section class="q-pt-none">
        <q-input v-model="modal.form.name" label="Name" autofocus filled bottom-slots/>
        <q-input v-model="modal.form.description" label="Description" type="textarea" autogrow filled/>
      </q-card-section>
      <q-card-actions align="right">
        <q-btn flat label="Cancel" v-close-popup/>
        <q-btn
            color="primary"
            :label="modal.mode === 'create' ? 'Create' : 'Save'"
            :loading="loading === modal.mode"
            :disable="!modal.form.name"
            @click="submitModal"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import {ref, toRefs} from 'vue'
import {useQuasar} from 'quasar'
import {api} from 'boot/xhr.js'
import draggable from 'vuedraggable'
import CustomDialogComponent from "components/customDialogComponent.vue";

const props = defineProps({
  assessment: {type: Object, required: true},
})

const {assessment} = toRefs(props)
const $q = useQuasar()
const loading = ref('')

const modal = ref({
  open: false,
  mode: 'create',
  pillar: null,
  form: {
    name: '',
    description: '',
  },
})

const openCreateModal = () => modal.value = {
  open: true,
  mode: 'create',
  pillar: null,
  form: {name: '', description: ''},
}

const openEditModal = pillar => modal.value = {
  open: true,
  mode: 'edit',
  pillar,
  form: {
    name: pillar.name,
    description: pillar.description,
  },
}

const submitModal = () => {
  if (modal.value.mode === 'create') {
    loading.value = 'create'
    api()
        .post(`/assessments/${assessment.value.id}/pillars`, modal.value.form)
        .then(r => {
          assessment.value.pillars.push(r.data)
          $q.notify({type: 'positive', message: 'Pillar created successfully.'})
          modal.value.open = false
        })
        .finally(() => loading.value = '')
  } else {
    loading.value = 'update'
    const pillarId = modal.value.pillar.id
    api()
        .put(`/pillars/${pillarId}`, modal.value.form)
        .then(r => {
          const i = assessment.value.pillars.findIndex(p => p.id === pillarId)
          assessment.value.pillars[i] = r.data
          $q.notify({type: 'positive', message: 'Pillar updated successfully.'})
          modal.value.open = false
        })
        .finally(() => loading.value = '')
  }
}

const deletePillar = pillarId => {
  $q.dialog({
    component: CustomDialogComponent,
    componentProps: {
      title: `Are you sure you want to delete this pillar?`,
    }
  }).onOk(() => {
    loading.value = `deletePillar-${pillarId}`
    api()
        .delete(`/pillars/${pillarId}`)
        .then(() => {
          const i = assessment.value.pillars.findIndex(p => p.id === pillarId)
          assessment.value.pillars.splice(i, 1)
          $q.notify({type: 'positive', message: 'Pillar deleted successfully.'})
        })
        .finally(() => loading.value = '')
  })
}

const persistOrder = () => {
  loading.value = 'updatePillarOrders'
  api()
      .put(`assessments/${props.assessment?.id}/update-pillar-orders`, {
        pillars: assessment.value.pillars.map((p, i) => ({
          id: p.id,
          order: i + 1,
        }))
      })
      .then(r => {
        Object.assign(assessment.value['pillars'], r.data)
        $q.notify({type: "positive", message: 'Pillar orders updated successfully'})
      })
      .finally(() => loading.value = '')
}
</script>

<style scoped lang="scss">
:deep(.pillar-card) {
  min-height: 150px;
  cursor: pointer;
  transition: box-shadow 0.5s ease;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08) !important;
  }
}
</style>
