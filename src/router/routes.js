import {LocalStorage} from 'quasar'
import { useUserStore } from 'stores/user-store.js'

const authCheck = async (to, from, next) => {
  try {
    if (LocalStorage.hasItem('assess-lite:user:auth')) {
      const userStore = useUserStore()
      if (!userStore.user && LocalStorage.hasItem('assess-lite:user:auth')) {
        await userStore.fetchUser()
      }
      return next()
    } else {
      LocalStorage.setItem('assess-lite:user:redirect', to.fullPath)
      return next({name: 'Login'})
    }
  } catch (error) {
    console.error('Error during authentication check:', error)
    if (error.response?.status === 401) {
      LocalStorage.removeItem('assess-lite:user:auth')
    }
    return next({name: 'Login'})
  }
}

const guestCheck = (to, from, next) => {
  LocalStorage.removeItem('assess-lite:user:redirect')
  if (!LocalStorage.hasItem('assess-lite:user:auth')) return next()
  else return next({name: 'Home'})
}

const routes = [
  {
    path: '/login',
    component: () => import('layouts/LoginLayout.vue'),
    beforeEnter: guestCheck,
    children: [
      {
        path: '',
        name: 'Login',
        component: () => import('pages/Auth/LoginPage.vue'),
      }
    ],
  },
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    beforeEnter: authCheck,
    redirect: {name: 'Dashboard'},
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('pages/IndexPage.vue')
      },

      /* Assessment */
      {
        path: '/assessments',
        name: 'Assessments',
        redirect: {name: 'Assessments List'},
        children: [
          {
            path: '',
            name: 'Assessments List',
            component: () => import('pages/Assessment/AssessmentsList.vue'),
            meta: {menuItem: 'Assessments List'}
          },
          {
            path: ':id',
            props: true,
            name: 'Company',
            redirect: {name: 'Company Details'},
            component: () => import('pages/Assessment/AssessmentPage.vue'),
            children: [

            ],
          }
        ]
      },

      /* My Profile */
      {
        path: '/my-profile',
        name: 'My Profile',
        component: () => import('pages/MyProfile/MyProfileDetails.vue'),
      },

    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
]

export default routes
