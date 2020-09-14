import Vue from 'vue';
import Router from 'vue-router';
import Home from '@/components/Home.vue'
import Login from './views/Login.vue';

import MessageEdit from './views/MessageEdit.vue'
//import Installations from '@/components/Installations.vue'

Vue.use(Router);

export const router = new Router({
  mode: 'history',
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home
    },
    {
      path: '/home',
      component: Home
    },
    {
      path: '/login',
      component: Login
    },
    {
      path: '/profile',
      name: 'profile',
      // lazy-loaded
      component: () => import('./views/Profile.vue')
    },
    {
      path: '/admin/installations/:id',
      name: 'InstUser',
      component: () => import('./components/InstUser.vue'),
      // children: [
      //   {
      //     meta: {
      //       showModal: true
      //     },
      //     path: 'channeledit/:Mid',
      //     component: MessageEdit,
      //     props: true
      //   }
      // ]
    },
    {
      path: '/admin',
      name: 'admin',
      // lazy-loaded
      component: () => import('./views/BoardAdmin.vue'),
      children: [
        {
          meta: {
            showModal: true
          },
          path: ':Mid',
          component: MessageEdit,
          props: true
        }
      ]
    },
    {
      path: '/mod',
      name: 'moderator',
      // lazy-loaded
      component: () => import('./views/BoardModerator.vue')
    },
    {
      path: '/user',
      name: 'user',
      // lazy-loaded
      component: () => import('./views/BoardUser.vue')
    },
    {
      // redirect to homepage all other routes
      path: '*',
      redirect: '/'
    }
  ]
});

router.beforeEach((to, from, next) => {
  const publicPages = ['/login', '/home', '/'];
  const authRequired = !publicPages.includes(to.path);
  const loggedIn = localStorage.getItem('user');

  // trying to access a restricted page + not logged in
  // redirect to login page
  if (authRequired && !loggedIn) {
    next('/login');
  } else {
    next();
  }
});
