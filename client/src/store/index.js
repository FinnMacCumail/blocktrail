import Vuex from 'vuex'
import Vue from 'vue'


import { auth } from './auth.module';
import { messages } from './messages.module';
import { admin } from './admin/admin.module';
import { installations } from './admin/installations.module';

Vue.use(Vuex);

export default new Vuex.Store({
  modules: {
    auth,
    messages,
    admin,
    installations
  }
});
