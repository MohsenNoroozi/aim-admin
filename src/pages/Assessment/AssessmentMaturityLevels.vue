<template>
  <q-card class="q-mb-md">
    <q-card-section>
      <q-item>
        <q-item-section>
          <q-item-label lines="1" class="section-title">
            Maturity Levels
            <q-badge v-if="loading === 'updateMaturityLevels'" class="q-ml-xs" color="grey-8" outline>
              <q-spinner class="q-mr-xs" size="11px"/>Saving
            </q-badge>
          </q-item-label>
          <q-item-label lines="1" caption>Tip: Drag handles to change ranges. Drag cards to reorder levels.</q-item-label>
        </q-item-section>
        <q-item-section side>
          <q-btn outline no-caps icon="add" label="Add level" @click="addLevel" :disable="loading === 'updateMaturityLevels'" />
        </q-item-section>
      </q-item>
    </q-card-section>

    <q-card-section>
      <div class="slider-wrapper q-mx-lg q-py-lg">
        <Slider
            :model-value="boundaries"
            :disabled="loading === 'updateMaturityLevels'"
            @change="v => {boundaries = v;updateMaturityLevels()}"
            :min="0"
            :max="4"
            :step="0.01"
            :lazy="false"
            :tooltips="true"
            :min-range="minGap"
            :format="v => numberFormat(v, 2)"
        />
        <div class="level-labels" aria-hidden="true">
          <div v-for="m in levelMarkers" :key="m.id" class="level-label" :style="{ left: m.left + '%' }">
            <q-chip dense class="level-chip">{{ m.label }}</q-chip>
          </div>
        </div>
      </div>
    </q-card-section>

    <q-card-section>
      <draggable
          v-model="levels"
          item-key="id"
          handle=".drag-handle"
          :animation="150"
          ghost-class="drag-ghost"
          class="column q-gutter-sm"
          :disabled="loading === 'updateMaturityLevels'"
          @end="updateMaturityLevels"
      >
        <template #item="{ element, index }">
          <q-card flat bordered class="q-pa-sm">
            <div class="row items-center no-wrap q-col-gutter-sm">
              <div class="col-auto">
                <q-btn flat round dense icon="drag_indicator" class="drag-handle" />
              </div>
              <div class="col">
                <q-input
                    v-model="element.name"
                    :disable="loading === 'updateMaturityLevels'"
                    :loading="loading === `updateMaturityLevel-name-${index}`"
                    data-level-name
                    label="Level name"
                    dense
                    filled
                    :maxlength="40"
                    :debounce="1500"
                    @update:model-value="() => updateMaturityLevel('name', index)"
                />
              </div>
              <div class="col-auto">
                <q-input
                    :model-value="numberFormat(boundaries[index], 2)"
                    @update:model-value="v => setLevelMin(index, v)"
                    dense filled type="number" label="Min"
                    :disable="index === 0 || loading === 'updateMaturityLevels'"
                    :min="0" :max="4" :step="0.01"
                    :debounce="750"
                    style="width:128px" />
              </div>
              <div class="col-auto">
                <q-input
                    :model-value="numberFormat(boundaries[index + 1], 2)"
                    @update:model-value="v => setLevelMax(index, v)"
                    dense filled type="number" label="Max"
                    :disable="index === levels.length - 1 || loading === 'updateMaturityLevels'"
                    :min="0" :max="4" :step="0.01"
                    :debounce="750"
                    style="width:128px" />
              </div>
              <div class="col-auto">
                <q-input
                    v-model="element.color"
                    label="Colour"
                    stack-label
                    filled
                    dense
                    :debounce="1500"
                    @update:model-value="() => updateMaturityLevel('color', index)"
                    style="width:166px"
                >
                  <template v-slot:prepend>
                    <div :style="`color:${element?.color ?? 'transparent'}`">&#9679;</div>
                  </template>
                  <template v-slot:append>
                    <q-icon name="colorize" class="cursor-pointer" size="sm">
                      <q-popup-proxy cover transition-show="scale" transition-hide="scale" @before-show="proxyColor = element?.color ?? ''">
                        <q-color v-model="proxyColor" flat square />
                        <q-btn label="OK" color="primary" flat square stretch class="full-width" v-close-popup @click="element.color = proxyColor;updateMaturityLevel('color', index)" />
                      </q-popup-proxy>
                    </q-icon>
                  </template>
                </q-input>
              </div>
              <div class="col-auto">
                <q-btn flat round dense icon="delete" color="negative" :disable="loading === 'updateMaturityLevels'" @click="deleteLevel(index)"  />
              </div>
            </div>
          </q-card>
        </template>
      </draggable>
    </q-card-section>
  </q-card>
</template>

<script setup>
import {computed, nextTick, ref, toRefs, watch} from 'vue'
import {useQuasar} from "quasar"
import {api} from "boot/xhr.js"
import {numberFormat} from "boot/helper.js"
import draggable from 'vuedraggable'
import Slider from '@vueform/slider'
import CustomDialogComponent from "components/customDialogComponent.vue"
import '@vueform/slider/themes/default.css'

const props = defineProps({
  assessment: {type: Object, required: true},
}), {assessment} = toRefs(props)

const minGap = 0.01

const $q = useQuasar()
const loading = ref('')
const levels = ref([])
const boundaries = ref([0, 4])
const proxyColor = ref('')

const levelMarkers = computed(() => {
  if (!levels.value?.length) return []
  const b = boundaries.value
  return levels.value.map((level, index) => {
    const min = (b[index] ?? 0) * 25
    const max = (b[index + 1] ?? 4) * 25
    const center = (min + max) / 2
    return {
      id: level.id,
      label: level.name,
      left: Math.max(0, Math.min(100, center)),
      min,
      max,
    }
  })
})

/**
 * Normalize boundaries (no overlap / no crossing / endpoints pinned)
 */
const normalizeBoundaries = next => {
  const arr = Array.isArray(next) ? [...next] : [0, 4]
  if (arr.length < 2) return [0, 4]

  // clamp + round
  for (let i = 0; i < arr.length; i++) {
    const n = Number(arr[i])
    arr[i] = Number.isFinite(n) ? Number(n.toFixed(2)) : 0
    arr[i] = Math.max(0, Math.min(4, arr[i]))
  }

  // pin endpoints
  arr[0] = 0
  arr[arr.length - 1] = 4

  // sort inner points
  const inner = arr.slice(1, -1).sort((a, b) => a - b)
  const out = [0, ...inner, 4]

  // enforce min gap L->R
  for (let i = 1; i < out.length; i++) {
    const minAllowed = out[i - 1] + minGap
    if (i === out.length - 1) {
      out[i] = 4
      out[i - 1] = Math.min(out[i - 1], 4 - minGap)
    } else {
      out[i] = Math.max(out[i], minAllowed)
    }
  }

  // enforce min gap R->L
  for (let i = out.length - 2; i >= 1; i--) {
    const maxAllowed = out[i + 1] - minGap
    out[i] = Math.min(out[i], maxAllowed)
  }

  out[0] = 0
  out[out.length - 1] = 4
  return out
}

/**
 * Inputs (Min/Max) editing
 */
const clampInt = (x) => {
  const n = Number(x)
  if (!Number.isFinite(n)) return 0
  return Math.min(4, Math.max(0, Math.round(n * 100) / 100))
}

const setLevelMin = (levelIndex, raw) => {
  if (levelIndex === 0) return
  const v = clampInt(raw)
  const next = [...boundaries.value]
  next[levelIndex] = v
  boundaries.value = normalizeBoundaries(next)
  updateMaturityLevels()
}

const setLevelMax = (levelIndex, raw) => {
  if (levelIndex === levels.value.length - 1) return
  const v = clampInt(raw)
  const next = [...boundaries.value]
  next[levelIndex + 1] = v
  boundaries.value = normalizeBoundaries(next)
  updateMaturityLevels()
}

const updateMaturityLevel = (field, index) => {
  const level = levels.value[index]
  loading.value = `updateMaturityLevel-${field}-${index}`
  api()
      .put(`/maturityLevels/${level.id}`, {[field]: level[field]})
      .then(r => {
        level[field] = r.data?.[field]
        $q.notify({type: "positive", message: 'Maturity-level updated successfully'})
      })
      .finally(() => loading.value = '')
}

const updateMaturityLevels = focusIndex => {
  if (levels.value.length < 2) boundaries.value = [0, 4]
  loading.value = 'updateMaturityLevels'
  api()
      .put(`assessments/${props.assessment?.id}/maturity-levels`, {
        levels: levels.value.map((l, i) => ({
          id: l.id ?? null,
          name: l.name,
          order: i + 1,
          minPercent: boundaries.value[i],
          maxPercent: boundaries.value[i + 1],
          description: l?.['description'] ?? null,
          nextSteps: l?.['nextSteps'] ?? null,
        }))
      })
      .then(r => {
        assessment.value.maturityLevels = Array.isArray(r.data) ? [...r.data] : []
        $q.notify({type: "positive", message: 'Maturity-levels updated successfully'})
      })
      .finally(() => loading.value = '')
      .then(() => {
        if (focusIndex) {
          nextTick(() => {
            const inputs = document.querySelectorAll('[data-level-name]')
            inputs[focusIndex]?.focus()
            inputs[focusIndex]?.select()
          })
        }
      })
}

const addLevel = () => {
  let bestIdx = 0
  if (levels.value.length < 1) {
    boundaries.value = [0, 4]
  } else {
    // Insert the new level after splitting the largest range
    const b = boundaries.value
    let bestSize = -1
    for (let i = 0; i < b.length - 1; i++) {
      const size = b[i + 1] - b[i]
      if (size > bestSize) {
        bestSize = size
        bestIdx = i
      }
    }

    const left = b[bestIdx]
    const right = b[bestIdx + 1]
    let mid = Number(((left + right) / 2).toFixed(2))
    mid = Math.max(left + minGap, Math.min(right - minGap, mid))

    boundaries.value = normalizeBoundaries([...b.slice(0, bestIdx + 1), mid, ...b.slice(bestIdx + 1)])
  }

  const newLevel = {name: `Level ${levels.value.length + 1}`}
  const nextLevels = [...levels.value]
  nextLevels.splice(bestIdx + 1, 0, newLevel)
  levels.value = nextLevels

  updateMaturityLevels(bestIdx + 1)
}

const deleteLevel = i => {
  const level = levels.value[i]
  $q.dialog({
    component: CustomDialogComponent,
    componentProps: {
      title: `Are you sure you want to delete ${level.name ?? 'this level'}?`,
    }
  }).onOk(() => {
    // remove one boundary handle to merge adjacent ranges (endpoints stay)
    const b = [...boundaries.value]

    let boundaryToRemoveIndex
    if (i === 0) boundaryToRemoveIndex = 1
    else if (i === levels.value.length - 1) boundaryToRemoveIndex = b.length - 2
    else boundaryToRemoveIndex = i

    b.splice(boundaryToRemoveIndex, 1)
    boundaries.value = normalizeBoundaries(b)

    const nextLevels = [...levels.value]
    nextLevels.splice(i, 1)
    levels.value = nextLevels

    updateMaturityLevels()
  })
}

watch(boundaries, v => {
      const norm = normalizeBoundaries(v)
      const same = norm.length === v.length && norm.every((n, i) => n === v[i])
      if (!same) boundaries.value = norm
    },
    {deep: true}
)

watch(() => props.assessment?.['maturityLevels'], v => {
  if (v?.length) {
    levels.value = v ?? []
    boundaries.value = [0, ...v.sort((a, b) => (a?.['maxPercent'] - b?.['maxPercent'])).map(l => l?.['maxPercent'] ?? 0)]
  }
}, {immediate: true})

/**
 * Keep boundaries length consistent with levels length (+1).
 * This matters if user adds/removes levels.
 */
watch(() => levels.value?.length, len => {
      const desired = len + 1
      if (boundaries.value.length === desired) return
      // If boundaries too short, extend by splitting last range repeatedly
      if (boundaries.value.length < desired) {
        let b = [...boundaries.value]
        while (b.length < desired) {
          // split largest range
          let bestIdx = 0
          let bestSize = -1
          for (let i = 0; i < b.length - 1; i++) {
            const size = b[i + 1] - b[i]
            if (size > bestSize) {
              bestSize = size
              bestIdx = i
            }
          }
          const left = b[bestIdx]
          const right = b[bestIdx + 1]
          let mid = Number(((left + right) / 2).toFixed(2))
          mid = Math.max(left + minGap, Math.min(right - minGap, mid))
          b = [...b.slice(0, bestIdx + 1), mid, ...b.slice(bestIdx + 1)]
        }
        boundaries.value = normalizeBoundaries(b)
        return
      }

      // If boundaries too long, remove inner handles from the end (keep 0/4)
      if (boundaries.value.length > desired) {
        const b = [...boundaries.value]
        while (b.length > desired) {
          // remove the last inner handle (before 4)
          b.splice(b.length - 2, 1)
        }
        boundaries.value = normalizeBoundaries(b)
      }
    }
)
</script>

<style scoped>
.slider-wrapper {
  position: relative;
}

.level-labels {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  pointer-events: none; /* keep slider fully draggable */
}

.level-label {
  position: absolute;
  transform: translate(-50%, -66%);
  white-space: nowrap;
}

.level-chip {
  pointer-events: none;
}

.drag-ghost {
  opacity: 0.6;
}

.drag-handle {
  cursor: grab;
}

.drag-handle:active {
  cursor: grabbing;
}

:deep(.slider-tooltip) {
  font-size: 12px;
}
</style>
