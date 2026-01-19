<template>
  <q-page class="q-px-md q-px-md-lg q-px-lg-xl">
    <h6 class="page-title">{{ route.name }}</h6>
    <q-breadcrumbs active-color="grey" class="text-grey q-mb-md">
      <q-breadcrumbs-el :to="{name: 'Home'}" exact label="Home"/>
      <q-breadcrumbs-el :to="{name: 'Participant List'}" exact label="Participants"/>
      <q-breadcrumbs-el disable :label="submission['completedAt'] ? date.formatDate(submission['completedAt'], 'YYYY-MM-DD HH:mm') : route.params.id" />
    </q-breadcrumbs>
    <q-card class="q-mb-md img-bg" style="--bg-image:url('/images/pages/assessment.svg')">
      <q-card-section>
        <div class="row q-px-md q-pt-sm">
          <div class="col-12 col-md">
            <div class="text-h5 text-bold text-shadow">
              {{ submission['completedAt'] ? date.formatDate(submission['completedAt'], 'DD/MM/YYYY HH:mm') : '' }}
              <q-chip icon="access_time" color="grey-4" size="12px" :label="date.getDateDiff(submission['completedAt'], submission['startedAt'], 'minutes') + ' min'" />
            </div>
            <q-item :to="{name: 'Assessment Overview', params: {id: submission?.assessment?.id}}" dense class="text-grey-4 border-dashed rounded-borders q-mt-sm" clickable style="width:256px" target="_blank">
              <q-item-section thumbnail class="q-pl-xs">
                <q-avatar size="md" class="bg-grey-4">
                  <q-img v-if="submission?.assessment?.organisation?.logo" :src="submission.assessment.organisation.logo" class="bg-teal-1 rounded-borders opacity-40">
                    <template v-slot:loading>
                      <div class="text-accent">
                        <q-spinner-ios/>
                      </div>
                    </template>
                    <template v-slot:error>
                      <q-icon color="grey" name="image_not_supported" size="xl"/>
                    </template>
                  </q-img>
                  <div>{{ (submission?.['assessment']?.['title'] ?? '')?.charAt(0) ?? '' }}</div>
                </q-avatar>
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-subtitle2 text-bold text-grey ellipsis">{{ submission?.assessment?.title ?? '' }}</q-item-label>
                <q-item-label caption lines="1">{{ submission?.assessment?.organisation?.name ?? '' }}</q-item-label>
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
          <q-route-tab :ripple="false" :to="{name: 'Participant Answers'}" label="Answers" exact replace/>
          <q-route-tab :ripple="false" :to="{name: 'Participant Feedback'}" label="Feedback" exact replace/>
        </q-tabs>
      </div>
    </q-card>
    <router-view v-slot="{ Component }">
      <keep-alive>
        <component :is="Component" :submission="submission" />
      </keep-alive>
    </router-view>
  </q-page>
</template>

<script setup>
import {onMounted, ref} from "vue"
import {date} from "quasar"
import {useRoute} from "vue-router"
import {api} from "boot/xhr.js"

const route = useRoute()
const loading = ref('')
const submission = ref({
  id: null,
  startedAt: '',
  completedAt: '',
  satisfaction: 0,
  feedback: '',
  experience: {
    clarity: '',
    length: '',
    other_reasons: [],
  },
})

onMounted(() => {
  loading.value = 'getSubmission'
  api()
      .get(`/submissions/${route.params.id}`)
      .then(r => submission.value = r.data)
      .finally(() => loading.value = '')
})
</script>
