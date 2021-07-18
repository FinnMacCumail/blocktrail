import Vue from 'vue'
import App from './App.vue'
import moment from 'moment';
import sanitizeHTML from 'sanitize-html';
//import { store } from './store/store'
import store from './store';
import { router } from './router';

import 'bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';

import './assets/styles/main.css'



import VeeValidate from 'vee-validate';
import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import {
  faHome,
  faUser,
  faUserPlus,
  faSignInAlt,
  faSignOutAlt,
  faVolumeUp,
  faInfoCircle,
  faTags,
  faSearch,
  faDatabase,
  faEdit,
  faTrashAlt,
  faWindowClose,
  faPlay
} from '@fortawesome/free-solid-svg-icons';

library.add(faHome, faUser, faUserPlus, faSignInAlt, faSignOutAlt, faVolumeUp, faInfoCircle, faTags, faSearch, faDatabase, faEdit, faTrashAlt, faWindowClose, faPlay);

import axios from 'axios'
import vSelect from 'vue-select'

import Toast from "vue-toastification";
// Import the CSS or use your own!
import "vue-toastification/dist/index.css";

const options = {
  // You can set your default options here
  position: "top-center",
  timeout: 1204,
  closeOnClick: false,
  pauseOnFocusLoss: false,
  pauseOnHover: false,
  draggable: false,
  draggablePercent: 0.6,
  showCloseButtonOnHover: false,
  hideProgressBar: true,
  closeButton: "button",
  icon: "fas fa-rocket",
  rtl: false
};

Vue.component('v-select', vSelect)

Vue.prototype.$sanitize = sanitizeHTML
Vue.prototype.$moment = moment
Vue.prototype.$axios = axios

Vue.config.productionTip = false

var VueScrollTo = require('vue-scrollto');
Vue.use(VueScrollTo)
Vue.use(VeeValidate);


Vue.use(Toast, options);
Vue.component('font-awesome-icon', FontAwesomeIcon);

new Vue({
  render: h => h(App),
  router,
  store,
}).$mount('#app')
