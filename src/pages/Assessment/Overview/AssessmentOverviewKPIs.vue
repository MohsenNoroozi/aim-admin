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
            <q-chip v-if="overallMaturityLevel?.name" color="positive" text-color="white" dense size="16px">
              <div class="ellipsis">{{ overallMaturityLevel.name }}</div>
              <q-tooltip :delay="500">Maturity Level</q-tooltip>
            </q-chip>
          </div>
          <div class="col-auto">
            <q-icon name="trending_up" size="56px" color="primary" />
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
            <q-icon name="groups" size="56px" color="primary" />
          </div>
        </q-card-section>
      </q-card>
    </div>

    <div class="col-12 col-sm-6 col-md-3">
      <q-card bordered flat class="overview-card">
        <q-card-section class="row items-center no-wrap">
          <div class="col">
            <div class="text-caption text-grey-6">Avg Satisfaction</div>
            <div v-if="loading" class="text-h5 text-grey-5">
              <q-spinner size="20px" />
            </div>
            <div v-else class="text-h4 text-bold">
              <span>{{ numberFormat(avgSatisfaction ?? 0, 2) }}</span>
            </div>
          </div>
          <div class="col-auto">
            <SatisfactionComponent :satisfaction="avgSatisfaction" />
          </div>
        </q-card-section>
      </q-card>
    </div>
  </div>
</template>

<script setup>
import {numberFormat} from "boot/helper.js"
import {computed, inject} from "vue";
import SatisfactionComponent from "components/SatisfactionComponent.vue";

const props = defineProps({
  participantsCount: {type: [String, Number], required: true},
  avgSatisfaction: {type: [String, Number], required: true},
  overallScore: {type: [String, Number], required: true},
  assessmentLevel: {type: Object, default: null},
  loading: {type: Boolean, default: false}
})

const getMaturityLevel = inject('getMaturityLevel')

const overallMaturityLevel = computed(() => props.assessmentLevel || getMaturityLevel(props.overallScore ?? 0))
</script>
