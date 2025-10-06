<template>
  <q-dialog ref="dialogRef" @hide="onDialogHide">
    <q-card class="q-dialog-plugin q-px-xl q-py-lg text-center">
      <q-card-section>
        <q-avatar class="border" icon="priority_high" size="80px" text-color="warning"/>
      </q-card-section>
      <q-card-section>
        <q-item-label class="q-mr-md">
          <q-item-label style="line-height:1.4rem !important;">{{ title }}</q-item-label>
          <q-item-label v-if="!!subTitle" caption class="q-pt-xs">{{ subTitle }}</q-item-label>
        </q-item-label>
      </q-card-section>
      <q-card-actions align="center" class="q-mt-lg">
        <q-btn color="negative" label="Yes, delete" no-caps padding="8px 24px" @click="onOKClick"/>
        <q-btn flat label="No, cancel" no-caps @click="onDialogCancel"/>
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import {useDialogPluginComponent} from 'quasar'

defineProps({
  title: {
    type: String,
    default: () => 'Are you sure you want to delete this?'
  },
  subTitle: {
    type: String,
    default: () => ''
  }
})

defineEmits([
  // REQUIRED; need to specify some events that your
  // component will emit through useDialogPluginComponent()
  ...useDialogPluginComponent.emits
])

const {dialogRef, onDialogHide, onDialogOK, onDialogCancel} = useDialogPluginComponent()

const onOKClick = () => onDialogOK()
</script>
