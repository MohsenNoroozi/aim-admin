<template>
  <q-layout class="bg-light-page" view="lHh Lpr lff">
    <q-header class="bg-light-page text-grey-8" height-hint="64" :elevated="scrollYPosition > 64">
      <q-toolbar style="height:64px">
        <q-btn v-if="$q.screen.lt.md" aria-label="Menu" class="q-mr-sm" dense flat icon="menu" round @click="toggleLeftDrawer"/>
        <q-space/>
        <div class="q-gutter-sm row items-center no-wrap">
          <q-btn class="q-pa-none border-radius" color='teal-1' flat>
            <q-avatar color="grey-4">
              <q-img v-if="user?.avatar" :ratio="1" :src="user.avatar" >
                <template v-slot:loading>
                    <q-spinner-ios size="sm" color="primary" />
                </template>
              </q-img>
              <q-img v-else-if="user?.id" alt="" class="bg-grey-4 cursor-pointer border-radius" src="/images/users.svg">
                <template v-slot:loading>
                  <div class="text-accent">
                    <q-spinner-ios size="sm" color="primary" />
                  </div>
                </template>
              </q-img>
            </q-avatar>
            <q-menu class="shadow-14" max-width="450px" transition-hide="jump-up" transition-show="jump-down">
              <q-card>
                <q-card-section>
                  <q-list style="min-width:275px">
                    <q-item>
                      <q-item-section avatar>
                        <div class="q-pa-xs">
                          <q-avatar class="bg-teal-5 border-radius" size="64px">
                            <q-img v-if="user?.avatar" :ratio="1" :src="user.avatar">
                              <template v-slot:loading>
                                <div class="text-accent">
                                  <q-spinner-ios />
                                  <div class="q-mt-md">Loading...</div>
                                </div>
                              </template>
                              <template v-slot:error>
                                <q-img alt="" class="text-teal-5" src="/images/users.svg"/>
                              </template>
                            </q-img>
                            <q-img v-else alt="" class="text-teal-5" src="/images/users.svg"/>
                          </q-avatar>
                        </div>
                      </q-item-section>
                      <q-item-section>
                        <q-item-label class="text-h6 ellipsis full-width text-black text-shadow">
                          {{ user?.name ?? '' }}
                        </q-item-label>
                        <q-item-label caption>{{ user?.email ?? '' }}</q-item-label>
                      </q-item-section>
                    </q-item>
                    <q-separator spaced/>
                    <q-item v-close-popup :to="{name: 'My Profile'}" class="q-px-md border-radius" clickable>
                      <q-item-section>My Profile</q-item-section>
                    </q-item>
                    <q-separator spaced/>
                    <q-item v-close-popup class="q-px-md border-radius" clickable @click="logout">
                      <q-item-section>Sign Out</q-item-section>
                    </q-item>
                  </q-list>
                </q-card-section>
              </q-card>
            </q-menu>
          </q-btn>
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      :mini="isDesktop && miniDrawer && !hovered"
      :overlay="!isDesktop"
      :mini-to-overlay="isDesktop && miniDrawer"
      :width="280"
      :mini-width="75"
      bordered
      dark
      show-if-above
      @mouseleave="hovered = false"
    >
      <q-btn v-if="$q.screen.gt.md" id="overlaid-toggle-btn" aria-label="Menu" color="white" size="10px" @click="toggleLeftDrawer">
        <q-icon name="keyboard_tab" color="primary" size="14px" :class="{'rotate-icon': miniDrawer}" />
      </q-btn>
      <q-scroll-area class="fit" @mouseover="hovered = true">
        <q-list padding>
          <q-item class="q-mb-md" style="min-height:64px">
            <q-item-section avatar>
              <q-img src="/images/icon.svg" width="32px">
                <template v-slot:loading>
                    <q-spinner-ios size="24px" />
                </template>
              </q-img>
            </q-item-section>
            <q-item-section>
              <q-item-label class="text-h6 text-bold text-white">{{ appName }}</q-item-label>
            </q-item-section>
          </q-item>
          <template v-for="(link, i) in links" :key="i">
            <template v-if="link.category">
              <q-expansion-item :model-value="shouldExpand(link)" dense-toggle :icon="link.icon" :label="link.category">
                <q-item v-for="item in link.items" :key="item.text" v-ripple :to="item.to" active-class="text-white text-bold bg-main-menu-background" :exact="false" clickable :disable="item.disabled">
                  <q-item-section avatar class="menu-bullet">&#8226;</q-item-section>
                  <q-item-section>
                    <q-item-label>{{ item.text }}</q-item-label>
                  </q-item-section>
                </q-item>
              </q-expansion-item>
            </template>
            <q-item v-else v-ripple :to="link.to" active-class="text-white text-bold bg-main-menu-background" clickable :exact="false" :disable="link.disabled">
              <q-item-section avatar>
                <q-icon :name="link.icon"/>
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ link.text }}</q-item-label>
              </q-item-section>
            </q-item>
          </template>
        </q-list>
      </q-scroll-area>
    </q-drawer>

    <q-page-container>
      <q-scroll-observer @scroll="onScroll" />
      <router-view/>
    </q-page-container>

    <q-footer height-hint="12px" class="bg-transparent text-grey-9">
      <q-toolbar inset>
        <div class="text-caption"><span class="text-grey">{{ date.formatDate(Date.now(), 'YYYY') }}©</span> {{ appName }}</div>
      </q-toolbar>
    </q-footer>
  </q-layout>
</template>

<script setup>
import {ref, watch} from "vue"
import {useQuasar, date} from "quasar"
import {useRoute, useRouter} from "vue-router"
import {storeToRefs} from "pinia"
import {useUserStore} from "stores/user-store.js"
import routes from 'src/router/routes'
import {api} from "boot/xhr.js";

const appName = import.meta.env.VITE_APP_NAME ?? 'Assess Lite'
const $q = useQuasar()
const route = useRoute()
const router = useRouter()

const userStore = useUserStore()
const {user} = storeToRefs(userStore)

const leftDrawerOpen = ref(false)
const miniDrawer = ref(false)
const isDesktop = $q.screen.gt.sm
const hovered = ref(false)
const scrollYPosition = ref(0)
const expandedCategory = ref(null)

const links = [
  {text: 'Dashboard', icon: 'dashboard', to: {name: 'Dashboard'}},
  {text: 'Assessments', icon: 'checklist', to: {name: 'Assessments'}},
]

const routePermissionMap = {}
;(function buildPermissionMap(routes) {
  routes.forEach(route => {
    if (route.name) routePermissionMap[route.name] = route.meta?.requiresPermission
    if (route.children) buildPermissionMap(route.children)
  })
})(routes)

const shouldExpand = link => link.category && link.category === expandedCategory.value

const toggleLeftDrawer = () => {
  if (isDesktop) {
    miniDrawer.value = !miniDrawer.value; // Toggle mini/full on desktop
    hovered.value = false;
    leftDrawerOpen.value = true; // Keep drawer open on desktop
  } else {
    leftDrawerOpen.value = !leftDrawerOpen.value; // Toggle hide/overlay on mobile
  }
}

const onScroll = info => scrollYPosition.value = info.position.top

const logout = () => {
  userStore.setUserData(null)
  $q.localStorage.removeItem('assess-lite:user:auth')
  $q.localStorage.setItem('assess-lite:user:redirect', route.fullPath)
  router.push({name: 'Login'})
  api().post('logout').catch(() => {})
}

watch(() => route.meta, meta => {
  expandedCategory.value = null
  for (const link of links) {
    if (link.items && link.items.find(item => item?.to?.name === meta['menuItem'])) {
      expandedCategory.value = link.category
      break
    }
  }
}, { immediate: true })
</script>

<style lang="scss" scoped>
:deep(.q-drawer) {
  #overlaid-toggle-btn {
    position: absolute;
    top: 26px;
    right: 0;
    transform: translateX(50%) !important;
    padding: 8px !important;
    box-shadow: 0 8px 14px rgba(15, 42, 81, 0.04);
    z-index: 20000;
    .q-icon {
      transition: transform .3s ease-in-out;
      transform: rotate(-180deg);
    }
    .rotate-icon {
      transform: rotate(0) !important;
    }
  }

  .q-list {
    .q-item {
      color: #9a9cae;
      font-size: 1rem;
      .q-item__section--side {
        align-items: center;
        min-width: 58px;
      }
    }
    .q-expansion-item {
      color: #9a9cae;
      border: none !important;
      .q-item__section--side.menu-bullet {
        font-size: 1.2rem;
        margin: 0 0 0 1.25rem !important;
        min-width: 38px !important;
        text-align: left !important;
      }
    }
  }
}
</style>

<style lang="scss">
body.screen--lg, body.screen--xl {
  .q-drawer:not(.q-drawer-mini){
    z-index: 2000; // the same as q-header
  }
  .q-footer{
    z-index: 1999; // less than q-drawer
  }
  .q-page-container {
    transition: padding .3s ease-in-out;
  }
}
</style>
