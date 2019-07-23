import Vue from 'vue'
import App from './App.vue'
import moment from 'moment';
import sanitizeHTML from 'sanitize-html';
import { store } from './store/store'

import axios from 'axios'
//import VueAxios from 'vue-axios'


Vue.prototype.$sanitize = sanitizeHTML
Vue.prototype.$moment = moment
Vue.prototype.$axios = axios

let Bootstrap = require("bootstrap")

Vue.config.productionTip = false

// var Vue = require('vue');
var VueScrollTo = require('vue-scrollto');
Vue.use(VueScrollTo)

new Vue({
  render: h => h(App),
  store,
}).$mount('#app')
