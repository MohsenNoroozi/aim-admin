<template>
  <q-card>
    <q-card-section>
      <div class="text-subtitle1 text-bold">Demographics</div>
    </q-card-section>
    <q-separator spaced/>
    <q-card-section>
      <div class="row q-col-gutter-md">
        <div v-for="(options,i) in data" :key="i" class="col-12 col-md-3 col-lg-4">
          <div class="text-subtitle1">{{ options?.[0]?.['question_label'] || "&nbsp;" }}</div>
          <q-linear-progress v-for="opt in options" :key="opt.id" size="32px" rounded :value="opt.percent/100" color="teal-4" class="q-mt-sm">
            <div class="absolute-full flex items-center justify-between text-black text-caption q-px-sm">
              <div>{{ opt?.label ?? '' }}</div>
              <div>
                <q-chip dense color="transparent">{{ percentFormat(opt.percent / 100) }}</q-chip>
                <q-chip dense icon="people">{{ opt?.['participants_count'] }}</q-chip>
              </div>
            </div>
          </q-linear-progress>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import {onMounted, ref} from "vue"
import {useRoute} from "vue-router"
import {api} from 'boot/xhr'
import {percentFormat} from "boot/helper.js"

const route = useRoute()
const loading = ref(false)
const data = ref([])

onMounted(() => {
  loading.value = true
  api()
      .get(`/assessments/${route.params?.id}/demographics`)
      .then(r => data.value = r.data)
      .finally(() => loading.value = false)
})
</script>