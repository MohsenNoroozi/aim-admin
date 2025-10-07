<template>
  <div class="relative-position" style="width: fit-content">
    <q-avatar :size="size" class="cursor-pointer shadow-3 q-mb-md bg-teal-1" :class="{'rounded-borders': square}" :square="square" @click="fileInput.click()">
      <q-img v-if="displayAvatar" :src="displayAvatar" class="bg-teal-1" :class="{'rounded-borders': square}">
        <template v-slot:loading>
          <div class="text-accent">
            <q-spinner-ios size="sm" />
          </div>
        </template>
        <template v-slot:error>
          <q-icon color="black" name="image_not_supported" :size="size"/>
        </template>
      </q-img>
      <q-img alt="" v-else-if="forUser" class="bg-teal-5" src="/images/users.svg" :img-style="{'height':'100%', 'width':'100%'}" />
      <q-icon v-else name="image" color="grey" size="64px" />
      <q-spinner v-if="loading" size="2em" />
    </q-avatar>
    <q-btn v-if="displayAvatar"
      round
      dense
      icon="delete"
      color="negative"
      class="absolute-top-right"
      size="sm"
      style="transform:translate(15%, -15%)"
      :disable="loading"
      @click.stop="removeAvatar"
    />
    <input ref="fileInput" type="file" accept="image/*" hidden @change="handleFileChange" />
  </div>
</template>

<script setup>
import {ref, computed} from 'vue'
import {useQuasar} from 'quasar'
import CustomDialogComponent from "components/customDialogComponent.vue"

const props = defineProps({
  avatar: String,
  loading: Boolean,
  square: {type: Boolean, default: false},
  forUser: {type: Boolean, default: true},
  size: {type: String, default: '128px'},
})

const emit = defineEmits(['update:avatar', 'delete:avatar'])

const $q = useQuasar()
const fileInput = ref(null)
const localAvatar = ref(null)

const displayAvatar = computed(() =>
   localAvatar.value ? URL.createObjectURL(localAvatar.value) : (props?.avatar || '')
)

const handleFileChange = e => {
  const file = e.target.files[0]
  if (!file) return

  if (!file.type.match('image.*')) {
    showError('Please select an image file')
    return
  }

  if (file.size > 2 * 1024 * 1024) {
    showError('File size exceeds 2MB limit')
    return
  }
  localAvatar.value = file
  emit('update:avatar', file)
}

const removeAvatar = async () => {
  if (props.loading) return

  const clearAvatar = () => {
    localAvatar.value = null
    emit('delete:avatar', null)
    resetFileInput()
  }

  if (!props?.avatar) {
    clearAvatar()
  } else {
    $q.dialog({
      component: CustomDialogComponent,
      componentProps: {
        title: "Are you sure you want to delete user's avatar?",
      }
    }).onOk(clearAvatar)
  }
}

const showError = message => {
  $q.notify({ type: 'negative', message })
  resetFileInput()
}

const resetFileInput = () => fileInput.value && (fileInput.value.value = '')
</script>
