<template>
  <q-input filled v-model="localDate" mask="##/##/####" :rules="dateRule" input-class="text-center text-h5 text-weight-bold" hide-bottom-space clearable debounce="500" @update:model-value="emitUpdate()">
    <template v-slot:append>
      <q-icon name="event" class="cursor-pointer">
        <q-popup-proxy cover transition-show="scale" transition-hide="scale" @show="proxyDate = (localDate || date.formatDate(new Date(), 'DD/MM/YYYY'))">
          <q-date v-model="proxyDate" mask="DD/MM/YYYY" today-btn>
            <div class="row items-center justify-end q-gutter-sm">
              <q-btn label="Cancel" color="primary" flat v-close-popup />
              <q-btn label="OK" color="primary" flat @click="localDate = proxyDate;emitUpdate()" v-close-popup />
            </div>
          </q-date>
        </q-popup-proxy>
      </q-icon>
    </template>
  </q-input>
</template>

<script setup>
import {ref, watch} from "vue"
import {date} from "quasar"
import {BritishDateRule} from "src/composables/BritishDateRule.js"

const props = defineProps({
  modelValue: {
    type: [String, null],
    required: true
  }
})
const emit = defineEmits(['update:modelValue'])

const localDate = ref('')
const proxyDate = ref('')
const dateRule = [v => !v || BritishDateRule.validate(v)]

const emitUpdate = () => {
  if (!localDate.value) return emit('update:modelValue', null)
  const formatted = localDate.value && date.formatDate(date.extractDate(localDate.value, 'DD/MM/YYYY'), 'YYYY-MM-DD')
  if (formatted !== props.modelValue || BritishDateRule.validate(formatted)) {
    emit('update:modelValue', formatted)
  }
}

watch(() => props.modelValue, v => localDate.value = v && date.formatDate(date.extractDate(v, 'YYYY-MM-DD'), 'DD/MM/YYYY'), {immediate: true})
</script>
