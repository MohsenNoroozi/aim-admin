<template>
  <div class="row q-col-gutter-lg reverse">
    <div class="col-12 col-md-auto">
      <q-card style="min-width:256px">
        <q-card-section>
          <div class="section-title">Logo</div>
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
          <div class="section-title">General</div>
          <q-input v-model="organisation.name" :loading="loading === 'update-name'" bottom-slots debounce="750" filled
                   input-class="text-h6 text-bold"
                   label="Name" @update:model-value="updateOrganisation('name')"/>

          <q-input
              v-model="organisation['websiteLink']"
              @update:model-value="updateOrganisation('websiteLink')"
              label="Website"
              :loading="loading === `updateOrganisation-websiteLink`"
              debounce="1500"
              filled
              bottom-slots
              type="url"
              :rules="[v => !v || v.startsWith('https://') || 'URL must start with https://']"
              placeholder="https://example.com"
              lazy-rules
          >
            <template v-if="organisation.websiteLink" v-slot:append>
              <q-btn
                  flat
                  icon="open_in_new"
                  round
                  size="sm"
                  @click="openURL(organisation.websiteLink)"
              />
            </template>
          </q-input>

          <div class="text-subtitle2 text-grey-8">Description</div>
          <q-editor
              :model-value="organisation?.description ?? ''"
              @update:model-value="v => organisation.description = v"
              :loading="loading === `updateOrganisation-description`"
              :toolbar="[
                [
                  { label: $q.lang.editor.align, icon: $q.iconSet.editor.align, fixedLabel: true, options: ['left', 'center', 'right', 'justify'] },
                  'unordered', 'ordered', 'outdent', 'indent'
                ],
                ['bold', 'italic', 'strike', 'underline', 'subscript', 'superscript'],
                ['hr', 'link'],
                [
                  { label: $q.lang.editor.formatting, icon: $q.iconSet.editor.formatting, list: 'no-icons', options: [ 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'code' ] },
                  'removeFormat'
                ],
                ['save']
              ]"
              height="192px"
              placeholder="Type your text here"
          >
            <template v-slot:save>
              <q-btn color="primary" icon="save" label="Save" padding="2px 8px" size="12px" @click="updateOrganisation('description')" />
            </template>
          </q-editor>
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
