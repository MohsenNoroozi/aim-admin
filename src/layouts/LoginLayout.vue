<template>
  <q-layout view='lHh Lpr lFf'>
    <q-page-container>
      <div class="row justify-center items-center fullscreen bg-gradient overflow-auto">
        <div class="col-10 col-sm-9 col-md-6 col-lg-4 col-xl-3 q-mx-auto q-mb-lg" style="min-width:350px">
          <div class="text-center q-mb-xl">
            <q-img src="/images/default_logo.png" height="64px" fit="contain">
              <template v-slot:loading>
                <div class="text-accent">
                  <q-spinner-ios color="dark" size="64px"/>
                </div>
              </template>
            </q-img>
          </div>
          <router-view/>
        </div>
      </div>
    </q-page-container>
  </q-layout>
</template>

<style lang="scss" scoped>
.bg-gradient {
  background: linear-gradient(-45deg, #371561, #13024F);
  background-size: 400% 400%;
}
</style>
