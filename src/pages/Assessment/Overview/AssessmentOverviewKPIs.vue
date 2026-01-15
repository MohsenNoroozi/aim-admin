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
            <div v-if="!loading" class="text-caption text-grey-7 q-mt-xs">
              <span v-if="data?.maturityLevel">
                Maturity: <b>{{ data?.maturityLevel?.name }}</b>
                ({{ data?.maturityLevel?.minPercent }}–{{ data?.maturityLevel?.maxPercent }})
              </span>
            </div>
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
            <q-icon name="sentiment_satisfied" size="56px" color="primary" />
          </div>
        </q-card-section>
      </q-card>
    </div>
  </div>
</template>

<script setup>
import {numberFormat} from "boot/helper.js"

defineProps({
  participantsCount: {type: [String, Number], required: true},
  avgSatisfaction: {type: [String, Number], required: true},
  overallScore: {type: [String, Number], required: true},
  loading: {type: Boolean, default: false}
})
</script>
