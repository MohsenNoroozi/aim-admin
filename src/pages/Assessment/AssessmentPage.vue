<template>
  <q-page class="q-px-xl">
    <h6 class="page-title">{{ route.name }}</h6>
    <q-breadcrumbs active-color="grey" class="text-grey q-mb-md" separator="-">
      <q-breadcrumbs-el :to="{name: 'Home'}" exact label="Home"/>
      <q-breadcrumbs-el :to="{name: 'Assessment List'}" exact label="Assessment list"/>
      <q-breadcrumbs-el disable label="Assessment"/>
    </q-breadcrumbs>

    <router-view v-slot="{ Component }">
      <keep-alive>
        <component :is="Component"/>
      </keep-alive>
    </router-view>
  </q-page>
</template>

<script setup>
import {onMounted, ref} from "vue"
import {extend} from "quasar"
import {useRoute} from "vue-router"
import {api} from "boot/xhr.js"

const route = useRoute()
const loading = ref('')
const assessment = ref({
  id: null,
  name: '',
  description: '',
})

onMounted(() => {
  loading.value = 'getAssessment'
  api()
    .get(`/assessments/${route.params.id}`)
    .then(r => extend(true, assessment.value, r.data))
    .finally(() => loading.value = '')
})
</script>
