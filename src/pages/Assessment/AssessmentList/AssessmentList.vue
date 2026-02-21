<template>
  <q-page class="q-px-md q-px-md-lg q-px-lg-xl">
    <q-toolbar>
      <div>
        <h6 class="page-title">Assessment List</h6>
        <q-breadcrumbs active-color="grey" class="text-grey q-mb-md">
          <q-breadcrumbs-el :to="{name: 'Home'}" exact label="Home"/>
          <q-breadcrumbs-el disable label="Assessment List"/>
        </q-breadcrumbs>
      </div>
    </q-toolbar>
    <div class="column">
      <div class="col fit">
        <div class="table-container" style="height:calc(100vh - 180px)!important">
          <AssessmentsTable />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import AssessmentsTable from "pages/Assessment/AssessmentList/AssessmentsTable.vue"
</script>