<template>
  <q-card>
    <q-card-section>
      <div class="text-subtitle1 text-weight-bold">Change Password</div>
    </q-card-section>
    <q-card-section>
      <q-form
        ref="formRef"
        autocapitalize="off"
        autocomplete="off"
        autocorrect="off"
        spellcheck="false"
        @submit="updatePassword"
      >
        <q-input
          v-model="newPassword"
          :rules="passwordRules"
          :type="hidePassword ? 'password' : 'text'"
          bottom-slots
          class="q-mb-md"
          label="New Password"
          lazy-rules
          name="new-password"
          filled
        >
          <template v-slot:append>
            <q-btn :icon="hidePassword ? 'visibility_off' : 'visibility'" dense flat round tabindex="-1" @click="hidePassword = !hidePassword"/>
          </template>
        </q-input>
        <q-input
          v-model='passwordConfirmation'
          :error="!passwordsMatch && passwordConfirmation.length > 0"
          :rules="passwordConfirmationRules"
          :type="hidePassword ? 'password' : 'text'" bottom-slots
          error-message="Passwords do not match"
          label="Confirm password"
          lazy-rules
          name="confirm-password"
          reactive-rules
          filled
        >
          <template v-slot:append>
            <q-btn :icon="hidePassword ? 'visibility_off' : 'visibility'" dense flat round tabindex="-1" @click="hidePassword = !hidePassword"/>
          </template>
        </q-input>

        <div class="text-right">
          <q-btn :disable="!(formValid)" :loading="loading === 'updatePassword'" color="primary" type="submit" outline no-caps>
            <q-icon left name="lock_reset" size="24px"/>
            Update My Password
          </q-btn>
        </div>
      </q-form>
    </q-card-section>
  </q-card>
</template>

<script setup>
import {computed, ref} from 'vue'
import {useQuasar} from 'quasar'
import {api} from 'src/boot/xhr.js'

const
  $q = useQuasar(),
  loading = ref(''),
  newPassword = ref(''),
  passwordConfirmation = ref(''),
  hidePassword = ref(true),
  formRef = ref(null)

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
  for (const rule of passwordRules) {
    if (rule(newPassword.value) !== true) return false
  }
  for (const rule of passwordConfirmationRules) {
    if (rule(passwordConfirmation.value) !== true) return false
  }
  return passwordsMatch.value
})

const updatePassword = () => {
  if (formRef.value && formRef.value.validate()) {
    loading.value = 'updatePassword'
    api().post('/me/password', {
      password: newPassword.value,
      passwordConfirmation: passwordConfirmation.value,
    })
      .then(r => {
        newPassword.value = ''
        passwordConfirmation.value = ''
        $q.notify({type: "positive", message: r.data.message ?? 'Password updated successfully!'})
      })
      .catch(() => formRef.value.focus())
      .finally(() => loading.value = '')
  }
}
</script>
