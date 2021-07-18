import Vue from 'vue';
import Router from 'vue-router';
import Home from '@/views/Home.vue'
import Login from './views/Login.vue';

Vue.use(Router);

export const router = new Router({
  mode: 'history',
  routes: [
    {
      path: '/',
      name: 'home',
      alias: '/home',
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
    // Below route to be replaced by dminUserInstallations
    {
      path: '/admin/installations/:id',
      name: 'InstUser',
      component: () => import('./components/InstUser.vue')
    },
    // admin component for CRUD of a user's installations with installation creator role 
    {
      path: '/admin/userinstallations/:id',
      name: 'adminUserInstallations',
      component: () => import('./components/AdminUserInstallations.vue')
    },
    {
      path: '/admin',
      name: 'admin',
      // lazy-loaded
      component: () => import('./views/BoardAdmin.vue')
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
      path: "/:inst",
      name: "InstallationsPath",
      props: true,
      component: () => import('./views/Installations.vue')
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
