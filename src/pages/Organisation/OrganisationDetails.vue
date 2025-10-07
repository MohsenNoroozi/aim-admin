<template>
  <div class="row q-col-gutter-lg q-mb-md reverse">
    <div class="col-12 col-md-auto">
      <q-card style="min-width:256px">
        <q-card-section>
          <div class="text-subtitle1 text-bold">Logo</div>
          <UserAvatar
            :avatar="organisation?.logo"
            :loading="loading === 'getOrganisation' || loading === 'updateLogo'"
            class="q-my-lg q-mx-auto"
            size="164px"
            square
            :for-user="false"
            @update:avatar="updateLogo"
            @delete:avatar="deleteLogo"
          />
        </q-card-section>
      </q-card>
    </div>

    <div class="col-12 col-md">
      <q-card class="q-mb-md">
        <q-card-section>
          <div class="text-subtitle1 text-bold">General</div>
        </q-card-section>
        <q-card-section>
          <q-input v-model="organisation.name" :loading="loading === 'update-name'" bottom-slots debounce="750" filled
                   input-class="text-h6 text-bold"
                   label="Name" @update:model-value="updateOrganisation('name')"/>
          <q-input v-model="organisation['description']" filled label="Description" rows="6" type="textarea"
                   @update:model-value="updateOrganisation('description')"/>
        </q-card-section>
      </q-card>
      <q-card class="q-mb-md">
        <q-card-section>
          <div class="text-subtitle1 text-bold">Social</div>
        </q-card-section>
        <q-card-section>
          <div class="row q-col-gutter-md">
            <div v-for="field in socialFields" :key="field.name" class="col-12 col-md-6">
              <q-input
                v-model="organisation[field.name]"
                :label="field.label"
                :loading="loading === `updateOrganisation-${field.name}`"
                debounce="750"
                outlined
                type="url"
                @update:model-value="updateOrganisation(field.name)"
              >
                <template v-if="organisation[field.name]" v-slot:append>
                  <q-btn flat icon="open_in_new" round size="sm" @click="openURL(organisation[field.name])" />
                </template>
              </q-input>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </div>
  </div>
  <q-btn :loading="loading === 'deleteOrganisation'" color="negative" icon="delete" label="Delete Organisation" outline
         @click="confirmOrganisationDelete"/>
</template>

<script setup>
import {ref, toRefs} from "vue"
import {useQuasar, openURL} from "quasar"
import {useRouter} from "vue-router"
import {api} from "boot/xhr.js"
import UserAvatar from "components/User/UserAvatar.vue"
import CustomDialogComponent from "components/customDialogComponent.vue"

const props = defineProps({
  organisation: {
    type: Object,
    required: true
  },
}), {organisation} = toRefs(props)

const socialFields = [
  {name: 'websiteLink', label: 'Website'},
  {name: 'facebookLink', label: 'Facebook Link'},
  {name: 'youtubeLink', label: 'Youtube Link'},
  {name: 'twitterLink', label: 'Twitter Link'},
]

const $q = useQuasar()
const router = useRouter()
const loading = ref('')

const updateLogo = file => {
  loading.value = 'updateLogo'
  const formData = new FormData()
  formData.append('logo', file)

  api()
    .post(`organisations/${organisation.value['id']}/logo`, formData, {
      headers: {'Content-Type': 'multipart/form-data'},
    })
    .then(r => {
      organisation.value.logo = r.data.logo
      $q.notify({type: "positive", message: "Organisation's logo updated successfully"})
    })
    .finally(() => loading.value = '')
}

const deleteLogo = () => {
  loading.value = 'deleteLogo'
  api()
    .delete(`organisations/${organisation.value['id']}/logo`)
    .then(r => {
      organisation.value.logo = null
      $q.notify({type: "positive", message: r.data.message ?? "Organisation's logo deleted successfully"})
    })
    .finally(() => loading.value = '')
}

const updateOrganisation = field => {
  loading.value = `update-${field}`
  api()
    .put(`organisations/${organisation.value['id']}`, {[field]: organisation.value[field]})
    .then(r => {
      organisation.value[field] = r.data?.[field] ?? null
      $q.notify({type: "positive", message: 'Organisation updated successfully'})
    })
    .finally(() => loading.value = '')
}

const confirmOrganisationDelete = () => {
  $q.dialog({
    component: CustomDialogComponent,
    componentProps: {
      title: `Are you sure you want to delete ${props.organisation['name'] ?? 'this organisation'}?`,
    }
  }).onOk(() => {
    loading.value = 'deleteOrganisation'
    api()
      .delete(`organisations/${props.organisation.id}`)
      .then(r => {
        router.push({name: 'Organisation List'})
        $q.notify({type: "positive", message: r.data.message ?? 'Organisation deleted successfully'})
      })
      .finally(() => loading.value = '')
  })
}
</script>
