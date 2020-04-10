import Vue from 'vue'
import App from './App.vue'
import moment from 'moment';
import sanitizeHTML from 'sanitize-html';
import { store } from './store/store'
import { router } from './router';
//import 'bootstrap';
//import 'bootstrap/dist/css/bootstrap.min.css';
import VeeValidate from 'vee-validate';
import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import {
  faHome,
  faUser,
  faUserPlus,
  faSignInAlt,
  faSignOutAlt
} from '@fortawesome/free-solid-svg-icons';

library.add(faHome, faUser, faUserPlus, faSignInAlt, faSignOutAlt);
let Bootstrap = require("bootstrap")

import axios from 'axios'

Vue.prototype.$sanitize = sanitizeHTML
Vue.prototype.$moment = moment
Vue.prototype.$axios = axios

Vue.config.productionTip = false

// var Vue = require('vue');
var VueScrollTo = require('vue-scrollto');
Vue.use(VueScrollTo)
Vue.use(VeeValidate);
Vue.component('font-awesome-icon', FontAwesomeIcon);

new Vue({
  render: h => h(App),
  router,
  store,
}).$mount('#app')
