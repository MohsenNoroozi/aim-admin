<template>
  <q-page class="q-px-md q-px-md-lg q-px-lg-xl">
    <q-toolbar>
      <div>
        <h6 class="page-title">{{ route.name }}</h6>
        <q-breadcrumbs active-color="grey" class="text-grey q-mb-md">
          <q-breadcrumbs-el :to="{name: 'Home'}" exact label="Home"/>
          <q-breadcrumbs-el :to="{name: 'Organisation List'}" exact label="Organisation list"/>
          <q-breadcrumbs-el class="ellipsis" disable :label="organisation?.name ?? route?.params?.id"/>
        </q-breadcrumbs>
      </div>
    </q-toolbar>

    <q-card class="q-mb-md img-bg" style="--bg-image: url('/images/pages/team.svg');">
      <q-card-section>
        <q-item>
          <q-item-section avatar>
            <q-img v-if="organisation?.['logo']" class="bg-teal-1 rounded-borders" :src="organisation['logo']" width="128px">
              <template v-slot:loading>
                <div class="text-accent">
                  <q-spinner-ios />
                  <div class="q-mt-md">Loading...</div>
                </div>
              </template>
              <template v-slot:error>
                <q-icon name="image_not_supported" size="xl" color="teal-4" />
              </template>
            </q-img>
            <q-img v-else class="rounded-borders bg-teal-1" width="96px" height="96px">
              <div class="flex justify-center items-center full-height full-width bg-teal-1">
                <q-icon name="image" size="xl" color="teal-4" />
              </div>
            </q-img>
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-h5 text-bold text-shadow ellipsis-2-lines">{{ organisation?.name ?? '' }}</q-item-label>
          </q-item-section>
        </q-item>
      </q-card-section>

      <q-separator inset spaced/>

      <div class="q-px-md q-px-sm-lg q-px-md-xl">
        <q-tabs outside-arrows mobile-arrows active-color="primary" indicator-color="primary" no-caps stretch align="left">
          <q-route-tab :ripple="false" :to="{name: 'Organisation Overview'}" label="Overview" exact replace/>
          <q-route-tab :ripple="false" :to="{name: 'Organisation Assessments'}" label="Assessments" exact replace/>
          <q-route-tab :ripple="false" :to="{name: 'Organisation Details'}" label="Settings" exact replace/>
        </q-tabs>
      </div>
    </q-card>

    <router-view v-slot="{ Component }">
      <keep-alive>
        <component :is="Component" :organisation="organisation" />
      </keep-alive>
    </router-view>
  </q-page>
</template>

<script setup>
import {onMounted, ref} from "vue"
import {extend} from "quasar"
import {useRoute} from "vue-router"
import {api} from "boot/xhr.js"

const route = useRoute()
const loading = ref('')
const organisation = ref({
  id: null,
  name: '',
  description: '',
})

onMounted(() => {
  loading.value = 'getOrganisation'
  api()
    .get(`/organisations/${route.params.id}`)
    .then(r => extend(true, organisation.value, r.data))
    .finally(() => loading.value = '')
})
</script>

<style lang="scss" scoped>
:deep(.q-img__container) {
  padding: 4px !important;
}
</style>
