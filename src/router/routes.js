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
  else return next({name: 'Root'})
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
    name: 'Root',
    component: () => import('layouts/MainLayout.vue'),
    beforeEnter: authCheck,
    redirect: {name: 'Assessments'},
    children: [
      {
        path: '/home',
        name: 'Home',
        component: () => import('pages/IndexPage.vue')
      },

      /* Organisation */
      {
        path: '/organisations',
        name: 'Organisations',
        redirect: {name: 'Organisation List'},
        children: [
          {
            path: '',
            name: 'Organisation List',
            component: () => import('pages/Organisation/OrganisationList.vue'),
            meta: {menuItem: 'Assessment List'}
          },
          {
            path: ':id',
            props: true,
            name: 'Organisation',
            redirect: {name: 'Organisation Assessments'},
            component: () => import('pages/Organisation/OrganisationPage.vue'),
            children: [
              {
                path: 'details',
                name: 'Organisation Details',
                component: () => import('pages/Organisation/OrganisationDetails.vue'),
                meta: {menuItem: 'Organisation List',}
              },
              {
                path: 'assessments',
                name: 'Organisation Assessments',
                component: () => import('pages/Organisation/OrganisationAssessments.vue'),
                meta: {menuItem: 'Organisation List',}
              },
              {
                path: 'overview',
                name: 'Organisation Overview',
                component: () => import('pages/Organisation/OrganisationOverview.vue'),
                meta: {menuItem: 'Organisation List',}
              },
            ],
          }
        ]
      },

      /* Assessment */
      {
        path: '/assessments',
        name: 'Assessments',
        redirect: {name: 'Assessment List'},
        children: [
          {
            path: '',
            name: 'Assessment List',
            component: () => import('pages/Assessment/AssessmentList/AssessmentList.vue'),
            meta: {menuItem: 'Assessment List'}
          },
          {
            path: ':id',
            props: true,
            name: 'Assessment',
            redirect: {name: 'Assessment Overview'},
            component: () => import('pages/Assessment/AssessmentPage.vue'),
            children: [
              {
                path: 'details',
                name: 'Assessment Details',
                component: () => import('pages/Assessment/AssessmentDetails.vue'),
                meta: {menuItem: 'Assessment List',}
              },
              {
                path: 'categories',
                name: 'Assessment Categories',
                component: () => import('pages/Assessment/AssessmentCategories.vue'),
                meta: {menuItem: 'Assessment List',}
              },
              {
                path: 'questionnaire',
                name: 'Assessment Questionnaire',
                component: () => import('pages/Assessment/Questionnaire/AssessmentQuestionnaire.vue'),
                meta: {menuItem: 'Assessment List',}
              },
              {
                path: 'overview',
                name: 'Assessment Overview',
                component: () => import('pages/Assessment/Overview/AssessmentOverview.vue'),
                meta: {menuItem: 'Assessment List',}
              },
            ],
          }
        ]
      },

      /* Submission */
      {
        path: '/participants',
        name: 'Participants',
        redirect: {name: 'Participant List'},
        children: [
          {
            path: '',
            name: 'Participant List',
            component: () => import('pages/Participant/ParticipantList.vue'),
            meta: {menuItem: 'Participant List'}
          },
          {
            path: ':id',
            props: true,
            name: 'Participant',
            redirect: {name: 'Participant Feedback'},
            component: () => import('pages/Participant/ParticipantPage.vue'),
            children: [
              {
                path: 'feedback',
                name: 'Participant Feedback',
                component: () => import('pages/Participant/ParticipantFeedback.vue'),
                meta: {menuItem: 'Participant List',}
              },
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
