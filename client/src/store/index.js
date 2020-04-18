import Vuex from 'vuex'
import Vue from 'vue'


import { auth } from './auth.module';
import { messages } from './messages.module';

Vue.use(Vuex);

export default new Vuex.Store({
  modules: {
    auth,
    messages
  }
});
