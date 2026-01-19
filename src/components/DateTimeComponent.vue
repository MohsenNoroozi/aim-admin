<template>
  <q-input filled v-model="localDate" mask="##/##/#### ##:##" :rules="dateRule" input-class="text-h5 text-bold" hide-bottom-space debounce="500" @update:model-value="emitUpdate()">
    <template v-slot:prepend>
      <q-icon name="event" class="cursor-pointer">
        <q-popup-proxy cover transition-show="scale" transition-hide="scale" @show="proxyDate = (localDate || date.formatDate(new Date(), 'DD/MM/YYYY HH:mm'))">
          <q-date v-model="proxyDate" mask="DD/MM/YYYY HH:mm" today-btn>
            <div class="row items-center justify-end q-gutter-sm">
              <q-btn label="Cancel" color="primary" flat v-close-popup />
              <q-btn label="OK" color="primary" flat @click="localDate = proxyDate;emitUpdate()" v-close-popup />
            </div>
          </q-date>
        </q-popup-proxy>
      </q-icon>
    </template>
    <template v-slot:append>
      <q-icon name="access_time" class="cursor-pointer">
        <q-popup-proxy cover transition-show="scale" transition-hide="scale" @show="proxyDate = (localDate || date.formatDate(new Date(), 'DD/MM/YYYY HH:mm'))">
          <q-time v-model="proxyDate" mask="DD/MM/YYYY HH:mm" format24h>
            <div class="row items-center justify-end q-gutter-sm">
              <q-btn label="Cancel" color="primary" flat v-close-popup />
              <q-btn label="OK" color="primary" flat @click="localDate = proxyDate;emitUpdate()" v-close-popup />
            </div>
          </q-time>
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
  const formatted = date.formatDate(date.extractDate(localDate.value, 'DD/MM/YYYY HH:mm'), 'YYYY-MM-DD HH:mm')
  if (formatted !== props.modelValue || BritishDateRule.validate(formatted)) {
    emit('update:modelValue', formatted)
  }
}

watch(() => props.modelValue, v => localDate.value = v && date.formatDate(v, 'DD/MM/YYYY HH:mm'), {immediate: true})
</script>
