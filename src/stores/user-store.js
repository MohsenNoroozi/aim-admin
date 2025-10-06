import {ref} from 'vue'
import {defineStore} from 'pinia'
import {api} from 'src/boot/xhr.js'

export const useUserStore = defineStore('user', () => {
  const user = ref(null)
  const setUserData = data => {
    user.value = data
  }

  const fetchUser = async () => {
    await api()
      .get('/me')
      .then(r => setUserData(r.data))
  }

  return {
    user,
    setUserData,
    fetchUser,
  }
})
