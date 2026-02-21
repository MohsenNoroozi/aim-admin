<template>
  <div class="column fit">
    <q-card v-if="$q.screen.gt.sm" class="row no-wrap q-gutter-none" style="height:calc(100vh - 370px);">
      <div id="tab-wrapper" class="col-auto rounded-borders column">
        <q-toolbar class="col-auto q-px-md q-py-sm">
          <div>Pages</div>
          <q-space/>
          <q-btn :loading="loading === 'createPage'" class="q-ml-sm" color="primary" dense flat icon="add" round @click="createPage"/>
        </q-toolbar>
        <q-separator />
        <q-list id="tab-list" class="col fit overflow-auto">
          <q-item
            v-for="(p, i) in (assessment?.pages ?? [])"
            :key="i"
            :id="`page-item-${i}`"
            :active="activeTab === i"
            active-class="bg-grey-4 text-bold"
            class="q-py-xs"
            clickable
            @click="activeTab = i"
          >
            <q-item-section>
              <q-item-label lines="1">
                Page {{ i + 1 }}: {{ p?.title || p?.pillar?.name || '' }}
              </q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-icon v-if="!p.isActive" name="unpublished" color="grey-5" size="xs" />
            </q-item-section>
          </q-item>
        </q-list>
      </div>
      <q-tab-panels v-model="activeTab" animated class="col full-width">
        <q-tab-panel v-for="(p,j) in assessment?.pages ?? []" :key="p.id" :name="j">
          <q-item class="q-mb-md rounded-borders">
            <q-item-section>
              <q-item-label class="text-h6">Page {{ j + 1 }}</q-item-label>
              <q-item-label caption>{{ p?.title || p?.pillar?.name || '' }}</q-item-label>
            </q-item-section>
            <q-item-section side>
              <div class="row">
                <PillarFilter
                    v-model="p.pillar"
                    @update:model-value="updatePillar(p)"
                    :assessment-id="assessment?.id"
                    dense filled hide-bottom-space
                    style="width:208px"
                />
                <q-chip v-if="!p.isActive" label="Inactive" color="grey-5" size="sm" text-color="grey-9" icon="unpublished" />
                <q-btn dense flat icon="settings" round @click="openPageDialog(p)" class="q-ml-sm" />
              </div>
            </q-item-section>
          </q-item>

          <q-list class="rounded-borders q-mb-md">
            <question-item v-for="(q, idx) in p.questions" :key="q.id"
              v-model="p.questions[idx]"
              :page-id="p.id"
              :assessment-id="assessment.id"
              :opened="openedQuestionId === q.id"
              @delete="p.questions.splice(idx, 1)"
              @duplicate="v => p.questions.splice((idx + 1), 0, { ...v })"
            />

            <div class="q-pb-md">
              <q-input
                v-model="newQuestion.text"
                :debounce="1500"
                :loading="loading === 'createQuestion'"
                outlined
                placeholder="New question…"
                @update:model-value="createQuestion(p)"
              >
                <template #loading>
                  <q-spinner-ios color="grey" size="sm"/>
                </template>
              </q-input>
            </div>
          </q-list>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <PageDialog
      v-model="pageDialog.show"
      :initialPage="pageDialog.page"
      @save="updatePage"
      @delete="deletePage"
    />
  </div>
</template>

<script setup>
import {nextTick, reactive, ref, toRefs} from 'vue'
import { useQuasar } from 'quasar'
import {api} from "boot/xhr.js"
import PageDialog from "pages/Assessment/Questionnaire/PageDialog.vue"
import QuestionItem from 'pages/Assessment/Questionnaire/QuestionItem.vue'
import PillarFilter from "components/Filter/PillarFilter.vue";

const props = defineProps({
  assessment: { type: Object, required: true }
}), { assessment } = toRefs(props)

const $q = useQuasar()
const loading = ref('')
const activeTab = ref(0)
const pageDialog = reactive({
  show: false,
  page: {id: '', title: '', description: '', isActive: true},
})
const newQuestion = reactive({text: ''})
const openedQuestionId = ref(null)

const openPageDialog = page => {
  pageDialog.page = {
    id: page?.id || null,
    title: page?.title || '',
    description: page?.description || '',
    isActive: page.isActive,
  }
  pageDialog.show = true
}

const createPage = () => {
  const pages = assessment.value?.pages ?? []
  loading.value = 'createPage'
  api()
    .post(`/assessments/${props.assessment.id}/pages`)
    .then(r => {
      $q.notify({type: "positive", message: 'Page created successfully'})
      pages.push(r.data)
      nextTick(() => {
        const idx = pages?.length - 1
        activeTab.value = idx
        document.getElementById(`page-item-${idx}`).scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      })
    })
    .finally(() => loading.value = '')
}

const updatePillar = page => {
  loading.value = 'updatePillar'
  api()
      .put(`/pages/${page.id}`, {pillarId: page?.pillar?.id})
      .then(() => $q.notify({type: "positive", message: 'Pillar updated successfully'}))
      .finally(() => loading.value = '')
}

const updatePage = page => {
  const i = (assessment.value?.pages ?? []).findIndex(p => p.id === page.id)
  if (i !== -1) Object.assign(assessment.value.pages[i], {
    id: page?.id || null,
    title: page?.title || '',
    description: page?.description || '',
    pillar: page.pillar ?? null,
    isActive: page.isActive,
  })
}

const deletePage = page => {
  const i = (assessment.value?.pages ?? []).findIndex(p => p.id === page.id)
  if (i !== -1) {
    assessment.value.pages.splice(i, 1)
    activeTab.value = (i > 0) ? (i -1) : 0
  }
}

const createQuestion = p => {
  loading.value = 'createQuestion'
  api()
    .post(`/pages/${p.id}/questions`, {text: newQuestion.text})
    .then(r => {
      (p.questions ??= []).push(r.data)
      openedQuestionId.value = r.data.id
      newQuestion.text = ''
    })
    .finally(() => loading.value = '')
}
</script>

<style scoped lang="scss">
#tab-wrapper {
  width: 256px;
  border-right: 1px solid $grey-4 !important;
  background-color: $grey-2;
  border-radius: 20px 0 0 20px !important;
}
#tab-list {
  background-color: $grey-1;
  border-radius: 0 0 0 20px !important;
}
.q-tab-panels {
  border-radius: 0 20px 20px 0 !important;
}
</style>
