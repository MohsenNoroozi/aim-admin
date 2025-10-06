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
          <div class="text-h5 text-bold text-accent q-mb-md text-center">Create New Password</div>
          <q-form
            ref="formRef"
            autocapitalize="off"
            autocomplete="off"
            autocorrect="off"
            class="q-px-xl full-height column justify-between"
            spellcheck="false"
            @submit="resetPassword"
          >
            <q-input v-model="email" class="q-mb-md" label="Email" :rules="emailRules" lazy-rules name="email" standout color="white" input-class="text-white" type="email" bottom-slots />
            <q-input
              v-model="newPassword"
              :rules="passwordRules"
              lazy-rules
              :type="hidePassword ? 'password' : 'text'"
              label="New Password"
              color="white"
              input-class="text-white"
              name="new-password"
              standout
              bottom-slots
              class="q-mb-md"
            >
              <template v-slot:append>
                <q-btn
                  :icon="hidePassword ? 'visibility_off' : 'visibility'"
                  class="q-mx-xs q-mt-md"
                  dense flat round
                  size="18px"
                  color="white"
                  tabindex="-1"
                  @click="hidePassword = !hidePassword"
                />
              </template>
            </q-input>
            <q-input
              v-model='passwordConfirmation'
              :rules="passwordConfirmationRules"
              lazy-rules
              reactive-rules :type="hidePassword ? 'password' : 'text'"
              label="Confirm password"
              color="white"
              input-class="text-white"
              name="confirm-password"
              standout
              bottom-slots
              :error="!passwordsMatch && passwordConfirmation.length > 0"
              error-message="Passwords do not match"
            >
              <template v-slot:append>
                <q-btn :icon="hidePassword ? 'visibility_off' : 'visibility'" class="q-mx-xs q-mt-md" dense flat round size='18px' color="white" tabindex='-1' @click='hidePassword = !hidePassword'/>
              </template>
            </q-input>

            <q-item v-if="state === 'success'" class="q-mx-auto q-my-lg border-radius" style="width:max-content" clickable :to="{name: 'Login'}">
              <q-item-section avatar>
                <AnimatedCheckmark />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-h6 text-bold text-positive">Password Reset!</q-item-label>
                <q-item-label caption class="text-h6 text-bold text-positive">You can now login with your new password.</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="open_in_new" />
              </q-item-section>
            </q-item>

            <div v-else class="text-center q-px-lg-lg q-px-xl-xl q-my-lg">
              <q-btn :disable="!(formValid)" :loading="loading === 'resetPassword'" color="primary" padding="8px 36px" size="lg" type="submit" unelevated style="border-radius:36px">
                <q-icon left name="lock_reset" size="24px"/>Reset Password
              </q-btn>
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </div>
  </div>
</template>

<script setup>
import {computed, onMounted, ref} from 'vue'
import {useQuasar} from 'quasar'
import {useRoute} from 'vue-router'
import {useUserStore} from "stores/user-store.js"
import {api, web} from 'src/boot/xhr.js'
import AnimatedCheckmark from "components/AnimatedCheckmark.vue"

const
  userStore = useUserStore(),
  $q = useQuasar(),
  route = useRoute(),
  loading = ref(''),
  token = ref(''),
  email = ref(''),
  newPassword = ref(''),
  passwordConfirmation = ref(''),
  hidePassword = ref(true),
  state = ref(''),
  formRef = ref(null)

const emailRules = [
  v => !!v || 'Email is required',
  v => /.+@.+\..+/.test(v) || 'Please enter a valid email'
]

const passwordRules = [
  v => !!v || 'Password is required',
  v => v.length >= 8 || 'Password must be at least 8 characters',
  v => /[A-Z]/.test(v) || 'Must contain at least one uppercase letter',
  v => /[a-z]/.test(v) || 'Must contain at least one lowercase letter',
  v => /[0-9]/.test(v) || 'Must contain at least one number',
  v => /[^A-Za-z0-9]/.test(v) || 'Must contain at least one special character'
]

const passwordConfirmationRules = [
  v => !!v || 'Please confirm your password'
]

const passwordsMatch = computed(() => newPassword.value === passwordConfirmation.value)

const formValid = computed(() => {
  for (const rule of emailRules) {
    if (rule(email.value) !== true) return false
  }
  for (const rule of passwordRules) {
    if (rule(newPassword.value) !== true) return false
  }
  for (const rule of passwordConfirmationRules) {
    if (rule(passwordConfirmation.value) !== true) return false
  }
  return passwordsMatch.value
})

const resetPassword = () => {
  if (formRef.value && formRef.value.validate()) {
    loading.value = 'resetPassword'
    web()
      .get('/sanctum/csrf-cookie')
      .then(() => api().post('/reset-password', {
        email: email.value,
        password: newPassword.value,
        passwordConfirmation: passwordConfirmation.value,
        token: token.value,
      }))
      .then(r => {
        $q.localStorage.removeItem('assess-lite:user:auth')
        userStore.setUserData(null)
        $q.notify({type: "positive", message: r.data.message ?? 'Password reset successfully!'})
        state.value = 'success'
      })
      .catch(() => formRef.value.focus())
      .finally(() => loading.value = '')
  }
}

onMounted(() => {
  token.value = route.query?.token ?? ''
  email.value = route.query?.email ?? ''
})
 </script>

<style lang="scss" scoped>
:deep(#wrapper) {
  #user-avatar-bg {
    display: inline-block;
    border-radius: 50%;
    background: linear-gradient(135deg, #020a46, #02093d);
    box-shadow: 4px 4px 4px rgba(0, 0, 0, 0.2);
  }

  .curved-box {
    background: linear-gradient(135deg, #02093d, #030e63);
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
    background: radial-gradient(circle at center, rgba($teal-7, 0.5), transparent);
    transform: rotate(28deg);
    pointer-events: none;
    border-radius: 50%;
  }

  .q-field--standout {
    .q-field__control {
      background-color: rgba($teal-7, 0.1) !important;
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
