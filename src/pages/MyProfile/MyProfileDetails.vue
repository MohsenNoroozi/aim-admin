<template>
  <q-page class="q-px-xl">
    <h6 class="page-title">{{ route.name }}</h6>
    <q-breadcrumbs active-color="grey" class="text-grey q-mb-md" separator="-">
      <q-breadcrumbs-el :to="{name: 'Home'}" exact label="Home"/>
      <q-breadcrumbs-el disable label="My Profile"/>
    </q-breadcrumbs>

    <div class="row q-col-gutter-md q-mb-md">
      <div class="col-12 col-md-8">
        <q-card class="q-mb-md">
          <q-card-section>
            <UserAvatar :avatar="user?.avatar" :loading="loading === 'getUser' || loading === 'updateAvatar'" class="q-ma-lg" size="164px" square @update:avatar="updateAvatar" @delete:avatar="deleteAvatar"/>
            <q-input v-model="user.name" :loading="loading === 'update-name'" bottom-slots debounce="750" filled input-class="text-h6 text-bold" label="My Name" @update:model-value="updateUser('name')" name="name"/>
          </q-card-section>
        </q-card>
        <UpdatePassword/>
      </div>
      <div class="col-12 col-md-4">
        <q-card>
          <q-card-section>
            <q-input
                     :model-value="user?.['createdAt'] ? date.formatDate(user['createdAt'], 'D MMMM YYYY, H:m') : ''"
                     disable input-class="text-h6 text-bold" label="My Joined Date" outlined name="createdAt"/>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import {ref} from "vue"
import {date, useQuasar} from "quasar"
import {useRoute} from "vue-router"
import {storeToRefs} from "pinia"
import {useUserStore} from "stores/user-store.js"
import {api} from "boot/xhr.js"
import UserAvatar from "components/User/UserAvatar.vue"
import UpdatePassword from "pages/MyProfile/updatePassword.vue"

const $q = useQuasar()
const route = useRoute()
const loading = ref('')

const userStore = useUserStore()
const {user} = storeToRefs(userStore)

const updateAvatar = file => {
  loading.value = 'updateAvatar'
  const formData = new FormData()
  formData.append('avatar', file)

  api()
    .post('me/avatar', formData, {
      headers: {'Content-Type': 'multipart/form-data'},
    })
    .then(r => {
      user.value.avatar = r.data.avatar
      $q.notify({type: "positive", message: "Your avatar updated successfully"})
    })
    .finally(() => loading.value = '')
}

const deleteAvatar = () => {
  loading.value = 'deleteAvatar'
  api()
    .delete('me/avatar')
    .then(r => {
      user.value.avatar = null
      $q.notify({type: "positive", message: r.data.message ?? "Your avatar deleted successfully"})
    })
    .finally(() => loading.value = '')
}

const updateUser = field => {
  loading.value = `update-${field}`
  api()
    .put('me', {[field]: user.value[field]})
    .then(r => {
      user.value[field] = r.data?.[field] ?? null
      $q.notify({type: "positive", message: `Your ${field} updated successfully`})
    })
    .finally(() => loading.value = '')
}
</script>
