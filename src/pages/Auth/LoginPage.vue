<template>
  <div class="row q-col-gutter-sm">
    <div id="wrapper" class="col-12">
      <q-card class="curved-box">
        <q-card-section class="text-center">
          <div id="user-avatar-bg" class="q-pa-sm">
            <q-avatar size="124px">
              <q-img alt="" src="/images/users.svg"/>
            </q-avatar>
          </div>
        </q-card-section>
        <q-card-section>
          <q-tab-panels v-model="panel" animated class="bg-transparent" style="height:320px">
            <q-tab-panel name="login" class="q-pa-none full-height">
              <q-form @submit="login" class="q-px-xl full-height column justify-between">
                <q-input ref="emailInput" v-model="email" class="q-mb-md" label="Email" name="email" standout color="white" input-class="text-white" type="email"/>
                <q-input ref="passwordInput" v-model='password' :type="hidePassword ? 'password' : 'text'" label='Password' color="white" input-class="text-white" name="password" standout>
                  <template v-slot:append>
                    <q-btn :icon="hidePassword ? 'visibility_off' : 'visibility'" class="q-mx-xs q-mt-md" dense flat round
                           size='18px' color="white"
                           tabindex='-1' @click='hidePassword = !hidePassword'/>
                  </template>
                </q-input>
                <div class="text-right">
                  <q-btn flat label="Forgot password?" class="q-mt-sm" color="white" no-caps @click="panel = 'resetPassword'" />
                </div>
                <div class="text-center q-px-xl q-my-lg">
                  <q-btn :disable="!(email && password)" :loading="loading === 'login'" color="secondary" padding="8px 36px" size="lg" type="submit" unelevated style="border-radius:36px">
                    <q-icon left name="login" size="24px"/>Login
                  </q-btn>
                </div>
              </q-form>
            </q-tab-panel>

            <q-tab-panel name="resetPassword" class="q-pa-none full-height">
              <q-form @submit="forgotPassword" class="q-px-xl full-height column justify-between">
                <div>
                  <q-input ref="resetEmailInput" v-model="email" autofocus label="Email" name="email" standout color="white" input-class="text-white" class="q-mb-md" type="email"/>
                  <q-btn flat icon="arrow_back" label="Back to Login" class="q-mb-md" color="white" no-caps @click="linkSent = false;panel = 'login'" />
                </div>

                <div class="text-center q-px-xl q-my-lg">
                  <q-btn v-if="!linkSent" :disable="!email" :loading="loading === 'forgotPassword'" color="secondary" padding="8px 36px" size="lg" type="submit" unelevated no-caps style="border-radius:36px">
                    <q-icon left name="send" size="24px"/>Send Reset Link
                  </q-btn>
                  <q-item v-else class="q-mx-auto q-my-lg" style="width:max-content">
                    <q-item-section thumbnail>
                      <AnimatedCheckmark />
                    </q-item-section>
                    <q-item-section>
                      <q-item-label class="text-left text-h6 text-bold text-positive">Password reset link sent!</q-item-label>
                      <q-item-label caption class="text-left text-h6 text-bold text-positive">Please check your inbox.</q-item-label>
                    </q-item-section>
                  </q-item>
                </div>
              </q-form>
            </q-tab-panel>
          </q-tab-panels>
        </q-card-section>
      </q-card>
    </div>
  </div>
</template>

<script setup>
import {ref} from 'vue'
import {useQuasar} from 'quasar'
import {useRouter} from 'vue-router'
import {api, web} from 'src/boot/xhr.js'
import AnimatedCheckmark from "components/AnimatedCheckmark.vue"

const
  $q = useQuasar(),
  router = useRouter(),
  loading = ref(''),
  panel = ref('login'),
  email = ref(''),
  password = ref(''),
  emailInput = ref(null),
  resetEmailInput = ref(null),
  passwordInput = ref(null),
  hidePassword = ref(true),
  linkSent = ref(false)

const login = () => {
  loading.value = 'login'
  web()
    .get('/sanctum/csrf-cookie')
    .then(() => api().post('/login', {email: email.value, password: password.value}))
    .then(() => {
      $q.localStorage.setItem('assess-lite:user:auth', '1')
      router.replace($q.localStorage.getItem('assess-lite:user:redirect') || {name: 'Home'})
    })
    .catch(() => {
      password.value = ''
      passwordInput.value.focus()
    })
    .finally(() => loading.value = '')
}
const forgotPassword = () => {
  loading.value = 'forgotPassword'
  web()
    .get('/sanctum/csrf-cookie')
    .then(() => api().post('/forgot-password', {email: email.value}))
    .then(r => {
      linkSent.value = true
      $q.notify({ type: 'positive', message: r.data.message ?? 'If your email exists, we sent a link.' })
    })
    .catch(() => resetEmailInput.value.focus())
    .finally(() => loading.value = '')
}
</script>

<style lang="scss" scoped>
:deep(#wrapper) {
  #user-avatar-bg {
    display: inline-block;
    border-radius: 50%;
    background: linear-gradient(135deg, #13024F, #371561);
    box-shadow: 4px 4px 4px rgba(0, 0, 0, 0.2);
  }

  .curved-box {
    background: linear-gradient(135deg, #371561, #13024F);
    border-radius: 24px;
    position: relative;
    overflow: hidden;
  }

  .curved-box::before {
    content: '';
    position: absolute;
    width: 900px;
    height: 1200px;
    top: -50%;
    left: 45%;
    background: radial-gradient(circle at center, rgba($teal-8, 0.5), transparent);
    transform: rotate(28deg);
    pointer-events: none;
    border-radius: 50%;
  }

  .q-field--standout {
    .q-field__control {
      background-color: rgba($teal-8, 0.1) !important;
      height: 68px;

      .q-field__native {
        //font-size: 32px !important;
        &:-webkit-autofill,
        &:-webkit-autofill:hover,
        &:-webkit-autofill:focus,
        &:-webkit-autofill:active,
        &:-webkit-autofill::first-line {
          -webkit-background-clip: text;
          -webkit-text-fill-color: #fff !important;
          //font-size: 32px !important;
        }
      }

      .q-field__label {
        //font-size: 24px;
        color: #c1c1c1 !important;
      }
    }
    &.q-field--highlighted .q-field__control {
      background-color: rgba($teal-7, 0.5) !important;
    }
  }
}
</style>
