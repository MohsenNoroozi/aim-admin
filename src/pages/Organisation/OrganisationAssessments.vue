<template>
  <div class="column" >
    <div class="col fit">
      <div class="table-container" style="height:calc(100vh - 380px)!important">
        <AssessmentsTable :organisation-id="route.params.id" />
      </div>
    </div>
  </div>
</template>

<script setup>
import {useRoute} from "vue-router"
import AssessmentsTable from "pages/Assessment/AssessmentList/AssessmentsTable.vue"

const route = useRoute()
</script>
