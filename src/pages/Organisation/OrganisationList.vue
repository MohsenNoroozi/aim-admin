<template>
  <q-page class="q-px-md q-px-md-lg q-px-lg-xl">
    <q-toolbar>
      <div>
        <h6 class="page-title">Organisation List</h6>
        <q-breadcrumbs active-color="grey" class="text-grey q-mb-md">
          <q-breadcrumbs-el :to="{name: 'Home'}" exact label="Home"/>
          <q-breadcrumbs-el disable label="Organisation List"/>
        </q-breadcrumbs>
      </div>
      <q-space />
      <q-btn color="primary" label="Create Organisation" no-caps rounded @click="createDialog = true"/>
      <q-dialog v-model="createDialog" backdrop-filter="blur(4px)" persistent>
        <q-card style="width:90%;min-width:300px;max-width:500px">
          <q-card-section>
            <div class="text-h6">Create New Organisation</div>
          </q-card-section>
          <q-form @submit="createOrganisation">
            <q-card-section>
              <UserAvatar class="text-center q-mx-auto q-mb-md" :for-user="false" square @update:avatar="file => newOrganisation.logo = file"/>
              <q-input v-model="newOrganisation.name" autofocus filled bottom-slots label="Organisation Name" />
              <q-input v-model="newOrganisation.description" label="Description" filled rows="6" type="textarea" />
            </q-card-section>
            <q-card-actions align="right">
              <q-btn v-close-popup flat label="Cancel"/>
              <q-btn
                :disable="!newOrganisation.name || newOrganisation.name === 'Super Admin'"
                :loading="loading === 'createOrganisation'"
                color="primary"
                icon="add" label="Create"
                type="submit"
              />
            </q-card-actions>
          </q-form>
        </q-card>
      </q-dialog>
    </q-toolbar>

    <q-card>
      <q-card-section>
        <q-toolbar class="q-mb-md">
          <q-input v-model="search" autofocus clearable color="primary" debounce="750" dense outlined placeholder="Search Organisations" style="max-width:300px" type="search">
            <template v-slot:prepend>
              <q-icon name="search"/>
            </template>
          </q-input>
        </q-toolbar>
        <div v-if="organisations && organisations.length > 0" class="row q-col-gutter-md">
          <div v-for="organisation in organisations" :key="organisation.id" class="col-12 col-md-4">
            <router-link :to="{name: 'Organisation', params: {id: organisation.id}}" class="no-decoration">
              <q-card bordered class="my-card" flat>
                <q-card-section horizontal>
                  <q-card-section class="q-pt-xs" style="width:calc(100% - 128px)">
                    <div class="text-h5 text-bold q-mt-md ellipsis">{{ organisation.name }}</div>
                    <div class="text-caption text-grey ellipsis-3-lines">{{ organisation?.description }}</div>
                  </q-card-section>

                  <q-card-section class="flex flex-center">
                    <q-avatar class="rounded-borders" color="grey-2" size="96px" square>
                      <q-img v-if="organisation?.logo" :img-style="{'height': '100%', 'width': '100%'}"
                             :src="organisation.logo" class="rounded-borders">
                        <template v-slot:loading>
                          <q-spinner-ios size="lg"/>
                        </template>
                      </q-img>
                      <q-icon v-else color="grey" name="image" size="100%"/>
                    </q-avatar>
                  </q-card-section>
                </q-card-section>

                <q-card-actions align="right">
                  <q-item class="text-grey-4 rounded-borders overflow-hidden" dense>
                    <q-item-section thumbnail>
                      <q-icon color="grey-4" name="assessment"/>
                    </q-item-section>
                    <q-item-section>
                      <div class="text-h6 text-bold ellipsis">{{
                          numberFormat(organisation?.['assessmentsCount'] ?? 0)
                        }}
                      </div>
                    </q-item-section>
                  </q-item>
                </q-card-actions>
              </q-card>
            </router-link>
          </div>
        </div>
        <div v-else-if="loading !== 'getOrganisations'" class="flex flex-center q-my-xl">
          <div class="text-center">
            <div class="text-grey q-mb-md">No organisation found!</div>
            <q-btn color="grey" icon="add" label="Create organisation" no-caps outline @click="createDialog = true"/>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import {ref, watch} from "vue"
import {useQuasar} from "quasar"
import {useRouter} from "vue-router"
import {api} from "boot/xhr.js"
import {numberFormat} from "boot/helper.js"
import UserAvatar from "components/User/UserAvatar.vue"

const $q = useQuasar()
const router = useRouter()
const loading = ref('')
const createDialog = ref(false)
const organisations = ref([])
const search = ref('')
const newOrganisation = ref({name: '', description: '', logo: ''})

const createOrganisation = () => {
  loading.value = 'createOrganisation'
  const formData = new FormData()
  formData.append('name', newOrganisation.value.name)
  formData.append('description', newOrganisation.value.description)
  formData.append('logo', newOrganisation.value?.['logo'] ?? null)

  api()
    .post('/organisations', formData, {
      headers: {'Content-Type': 'multipart/form-data'},
    })
    .then(r => {
      $q.notify({type: "positive", message: 'Organisation created successfully'})
      router.push({name: 'Organisation Details', params: {id: r.data.id}})
    })
    .finally(() => loading.value = '')
}

const getOrganisations = () => {
  loading.value = 'getOrganisations'
  api()
    .get('organisations', {
      params: {
        search: search.value
      }
    })
    .then(r => organisations.value = r.data)
    .finally(() => loading.value = '')
}

watch(() => search.value, () => getOrganisations(), {immediate: true})
</script>
