<template>
  <q-page class="q-px-xl">
    <div class="flex justify-between items-center">
      <div>
        <h6 class="page-title">Assessment List</h6>
        <q-breadcrumbs active-color="grey" class="text-grey q-mb-md" separator="-">
          <q-breadcrumbs-el :to="{name: 'Home'}" exact label="Home"/>
          <q-breadcrumbs-el disable label="Assessment List"/>
        </q-breadcrumbs>
      </div>
      <q-btn color="primary" label="Create Assessment" no-caps @click="createDialog = true"/>
      <q-dialog v-model="createDialog" backdrop-filter="blur(4px)" persistent>

      </q-dialog>
    </div>

  </q-page>
</template>

<script setup>
import {ref} from "vue"

const createDialog = ref(false)
</script>
