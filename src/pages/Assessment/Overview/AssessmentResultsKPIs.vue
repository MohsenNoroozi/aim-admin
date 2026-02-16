<template>
  <div class="column q-col-gutter-y-sm q-col-gutter-x-md">
    <div class="col-12 col-sm-6 col-md-3">
      <q-card bordered flat class="overview-card">
        <q-card-section class="row items-center no-wrap">
          <div class="col">
            <div class="text-caption text-grey-6">Overall Score</div>
            <div v-if="loading" class="text-h5 text-grey-5">
              <q-spinner size="20px" />
            </div>
            <div v-else class="text-h4 text-bold">
              <span>{{ numberFormat(overallScore ?? 0, 2) }}</span>
            </div>
          </div>
          <div class="col-auto">
            <q-icon name="grade" size="48px" color="primary" />
          </div>
        </q-card-section>
      </q-card>
    </div>

    <div class="col-12 col-sm-6 col-md-3">
      <q-card bordered flat class="overview-card">
        <q-card-section class="row items-center no-wrap">
          <div class="col">
            <div class="text-caption text-grey-6">Maturity Level</div>
            <template v-if="!loading">
                <div class="text-h5 text-bold ellipsis">
                  <q-icon name="circle" size="24px" :style="{'color': overallMaturityLevel?.color ?? 'transparent'}" />
                  {{ overallMaturityLevel?.name ?? 'Unknown' }}
                </div>
            </template>
            <div v-else class="text-h5 text-grey-5">
              <q-spinner size="20px" />
            </div>
          </div>
          <div class="col-auto">
            <q-icon name="trending_up" size="48px" color="primary" />
          </div>
        </q-card-section>
      </q-card>
    </div>

    <div class="col-12 col-sm-6 col-md-3">
      <q-card bordered flat class="overview-card">
        <q-card-section class="row items-center no-wrap">
          <div class="col">
            <div class="text-caption text-grey-6">Participants</div>
            <div v-if="loading" class="text-h5 text-grey-5">
              <q-spinner size="20px" />
            </div>
            <div v-else class="text-h4 text-bold">
              {{ numberFormat(participantsCount ?? 0) }}
            </div>
          </div>
          <div class="col-auto">
            <q-icon name="groups" size="48px" color="primary" />
          </div>
        </q-card-section>
      </q-card>
    </div>
  </div>
</template>

<script setup>
import {numberFormat} from "boot/helper.js"
import {computed, inject} from "vue"

const props = defineProps({
  participantsCount: {type: [String, Number], required: true},
  overallScore: {type: [String, Number], required: true},
  assessmentLevel: {type: Object, default: null},
  loading: {type: Boolean, default: false}
})

const getMaturityLevel = inject('getMaturityLevel')

const overallMaturityLevel = computed(() => props.assessmentLevel || getMaturityLevel(props.overallScore ?? 0))
</script>
