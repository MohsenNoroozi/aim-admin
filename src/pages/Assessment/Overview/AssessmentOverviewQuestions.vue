<template>
  <q-card>
    <q-card-section>
      <div class="text-subtitle1 text-bold">Questions Performance</div>
    </q-card-section>
    <q-separator spaced/>
    <div class="q-px-md q-px-sm-lg q-px-md-xl">
      <q-tabs v-model="activePage" outside-arrows mobile-arrows active-color="primary" indicator-color="primary" no-caps stretch align="left" active-class="text-primary">
        <q-tab v-for="page in pillarPages" :key="page.id" :name="page.id" class="text-bold">
          {{ page.title ?? page?.pillar?.name ?? '' }}
        </q-tab>
      </q-tabs>
    </div>

    <q-tab-panels v-model="activePage" animated>
      <q-tab-panel v-for="page in pillarPages" :key="page.id" :name="page.id">
        <q-list separator dense>
          <q-item v-for="(question, i) in page.questions" :key="question.id">
            <q-item-section thumbnail>
              <q-item-label>{{ i + 1 }}</q-item-label>
            </q-item-section>
            <q-item-section>
              <q-item-label lines="1">{{ question.text }}</q-item-label>
            </q-item-section>
            <q-item-section v-if="question?.['maturityLevel']?.['name'] && (question?.['avgScore'] > question?.['maturityThreshold'])" side>
              <q-chip :label="question['maturityLevel']['name']" color="positive" text-color="white" />
              <q-tooltip :delay="500" anchor="top left">Maturity Level</q-tooltip>
            </q-item-section>
            <q-item-section v-if="Number(question?.['weight'] ?? 1) !== 1" side>
              <q-chip :label="'x' + question['weight']" color="teal" text-color="white" dense />
              <q-tooltip :delay="500" anchor="top left">Weight</q-tooltip>
            </q-item-section>
            <q-item-section side class="relative-position">
              <q-avatar color="primary" text-color="white" size="lg">
                <div class="text-subtitle2 text-bold">
                  {{ numberFormat(question?.['avgScore'] ?? 0, 2) }}
                </div>
              </q-avatar>
              <q-tooltip :delay="500" anchor="top right">Score</q-tooltip>
            </q-item-section>
          </q-item>
        </q-list>
      </q-tab-panel>
    </q-tab-panels>
  </q-card>
</template>

<script setup>
import {computed, onMounted, ref, watch} from 'vue'
import {useRoute} from "vue-router"
import {api} from "boot/xhr.js"
import {numberFormat} from "boot/helper.js"

const route = useRoute()
const loading = ref(false)
const activePage = ref(null)
const pages = ref([])

const pillarPages = computed(() => pages.value.filter(p => !!p.pillar))

watch(() => pillarPages.value, v => activePage.value = v?.[0]?.id ?? null, {immediate: true})

onMounted(() => {
  loading.value = true
  api()
      .get(`/assessments/${route.params?.id}/pages`)
      .then(r => pages.value = r?.data)
      .finally(() => loading.value = false)
})
</script>