<template>
  <q-input
    v-model="localDate"
    :rules="dateRule"
    :label
    outlined
    dense
    mask="##/##/####"
    :input-style="{ minWidth: '46px !important' }"
    debounce="500"
  >
    <template v-slot:append>
      <q-icon class="cursor-pointer" name="event">
        <q-popup-proxy
          cover
          transition-hide="scale"
          transition-show="scale"
          @show="proxyDate = (localDate || date.formatDate(new Date(), 'DD/MM/YYYY'))"
        >
          <q-date v-model="proxyDate" mask="DD/MM/YYYY" today-btn>
            <div class="row items-center justify-end q-gutter-sm">
              <q-btn v-close-popup color="primary" flat label="Cancel" />
              <q-btn
                v-close-popup
                color="primary"
                flat
                label="OK"
                @click="localDate = proxyDate"
              />
            </div>
          </q-date>
        </q-popup-proxy>
      </q-icon>
    </template>
  </q-input>
</template>

<script setup>
import {ref, watch} from "vue"
import { date } from "quasar"
import { BritishDateRule } from "src/composables/BritishDateRule.js"

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  label: {
    type: String,
    default: "Date"
  }
})

const emit = defineEmits(['update:modelValue'])

const localDate = ref('')
const proxyDate = ref('')

const dateRule = [
  v => !v || BritishDateRule.validate(v),
]

watch(() => props.modelValue, v => {
  localDate.value = v && date.formatDate(date.extractDate(v, 'YYYY-MM-DD'), 'DD/MM/YYYY')
}, {immediate: true})

watch(localDate, v => {
  const formattedLocalDate = v && date.formatDate(date.extractDate(v, 'DD/MM/YYYY'), 'YYYY-MM-DD')
  if (formattedLocalDate !== props.modelValue || BritishDateRule.validate(formattedLocalDate)) {
    emit('update:modelValue', formattedLocalDate)
  }
})
</script>

<style lang="scss" scoped>
:deep(.q-field__inner) {
  width: 224px !important;
  .q-field__control {
    height: 48px !important;
  }
}
</style>
