import Axios from "axios";
import authHeader from '../services/auth-header';


export const admin = {
    namespaced: true,
    state: {
        results: [],
        channels: []
    },
    actions: {
        // get tts messages on boardadmin load
        getmessages: async (context, mid) => {
            const url = 'https://localhost:8989/api/getmessagetts/' + mid
            let data = await Axios.get(url, { headers: authHeader() })
            context.commit('getmessages', data.data)
        }
    },
    mutations: {
        getmessages: (state, payload) => {
            state.results = payload
        }
    }
};