<template>
  <q-page class="q-px-md q-px-md-lg q-px-lg-xl">
    <h6 class="page-title">{{ route.name }}</h6>
    <q-breadcrumbs active-color="grey" class="text-grey q-mb-md">
      <q-breadcrumbs-el :to="{name: 'Home'}" exact label="Home"/>
      <q-breadcrumbs-el :to="{name: 'Assessment List'}" exact label="Assessment List"/>
      <q-breadcrumbs-el disable :label="assessment?.title ?? route.params.id"/>
    </q-breadcrumbs>

    <q-card class="q-mb-md img-bg" style="--bg-image:url('/images/pages/assessment.svg')">
      <q-card-section>
        <div v-if="status !== 'Active'" class="ribbon-vertical text-subtitle1 grey-5">
          <q-item dense class="q-pa-none">
            <q-item-section>
              <q-item-label>{{ status }}</q-item-label>
            </q-item-section>
          </q-item>
        </div>

        <div class="row reverse q-px-md q-pt-sm">
          <div class="col-12 col-md-auto text-right">
            <q-btn color="primary" class="q-my-md" @click.prevent="openFormattedURL(assessmentUrl)" no-caps :href="assessmentUrl">
              <div>View as Participant <q-icon name="open_in_new" right size="xs" /></div>
            </q-btn>
          </div>
          <div class="col-12 col-md">
            <div class="text-h5 text-bold text-shadow">{{ assessment?.title ?? '' }}</div>
            <q-item :to="{name: 'Organisation Details', params: {id: assessment?.organisation?.id}}" dense class="text-grey-4 border-dashed rounded-borders q-mt-sm" clickable style="width:256px" target="_blank">
              <q-item-section thumbnail class="q-pl-xs">
                <q-avatar size="xs" class="bg-grey-4">
                  <q-img v-if="assessment?.organisation?.['logo']" :src="assessment?.organisation['logo']" class="bg-teal-1 rounded-borders opacity-40">
                    <template v-slot:loading>
                      <div class="text-accent">
                        <q-spinner-ios/>
                      </div>
                    </template>
                    <template v-slot:error>
                      <q-icon color="grey" name="image_not_supported" size="xl"/>
                    </template>
                  </q-img>
                  <div>{{ assessment?.['organisation']?.['name'].charAt(0) ?? '' }}</div>
                </q-avatar>
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-subtitle2 text-bold text-grey ellipsis">
                  {{ assessment?.organisation?.name ?? '' }}
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon color="grey-5" name="open_in_new" size="14px"/>
              </q-item-section>
            </q-item>
          </div>
        </div>
      </q-card-section>

      <q-separator inset spaced/>

      <div class="q-px-md q-px-sm-lg q-px-md-xl">
        <q-tabs outside-arrows mobile-arrows active-color="primary" indicator-color="primary" no-caps stretch align="left">
          <q-route-tab :ripple="false" :to="{name: 'Assessment Results'}" label="Results" exact replace/>
          <q-route-tab :ripple="false" :to="{name: 'Assessment Questionnaire'}" label="Questionnaire" exact replace/>
          <q-route-tab :ripple="false" :to="{name: 'Assessment Categories'}" label="Pillars & Levels" exact replace/>
          <q-route-tab :ripple="false" :to="{name: 'Assessment Details'}" label="Settings" exact replace/>
        </q-tabs>
      </div>
    </q-card>

    <router-view v-slot="{ Component }">
      <keep-alive>
        <component :is="Component" :assessment="assessment" />
      </keep-alive>
    </router-view>
  </q-page>
</template>

<script setup>
import {computed, onMounted, provide, ref} from "vue"
import {useRoute} from "vue-router"
import {api} from "boot/xhr.js"
import {openFormattedURL} from "boot/helper.js"

const route = useRoute()
const loading = ref('')
const assessment = ref({
  id: null,
  name: '',
  isActive: true,
  startsAt: '',
  expiresAt: '',
  description: '',
  pages: [],
  tips: []
})

const now = new Date()
const status = computed(() => {
  const {isActive, startsAt, expiresAt} = assessment.value
  if (!isActive) return 'Inactive'

  if (startsAt && new Date(startsAt) > now) {
    return 'Unavailable'
  }
  if (expiresAt && new Date(expiresAt) < now) {
    return 'Expired'
  }
  return 'Active'
})

const assessmentUrl = computed(() => {
  const base = import.meta.env.VITE_APP_USER_URL
  const path = `/assessment/${assessment.value?.['uuid']}/introduction`
  return new URL(path, base).toString()
})

provide('getMaturityLevel', score => {
  if (!score) return {};
  let res = {}
  const v = Math.round(score * 100) / 100
  ;(assessment.value?.['maturityLevels'] ?? []).forEach(item => {
    if ((v >= item.minPercent) && (v <= item.maxPercent)) res = item
  })
  return res
})

onMounted(() => {
  loading.value = 'getAssessment'
  api()
    .get(`/assessments/${route.params.id}`)
    .then(r => assessment.value = r.data)
    .finally(() => loading.value = '')
})
</script>
