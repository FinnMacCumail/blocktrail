import Vue from 'vue'
import App from './App.vue'
import moment from 'moment';
import sanitizeHTML from 'sanitize-html';
Vue.prototype.$sanitize = sanitizeHTML
Vue.prototype.$moment = moment

Vue.config.productionTip = false

// var Vue = require('vue');
var VueScrollTo = require('vue-scrollto');
Vue.use(VueScrollTo)

new Vue({
  render: h => h(App),
}).$mount('#app')
