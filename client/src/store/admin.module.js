import Axios from "axios";
import authHeader from '../services/auth-header';


export const admin = {
    namespaced: true,
    state: {
        results:[]
    },
    actions: {
        getmessages: async (context) => {
            //const url = `${window.location.protocol}//${window.location.host}/api/getmessages/1`
            const url = 'https://localhost:8989/api/getmessages/1'
            let data = await Axios.get(url, { headers: authHeader() })
            console.log(data.data)
            context.commit('getmessages', data.data)
        }
    },
    mutations: {
        getmessages: (state, payload) => {
            state.results = payload
        }
    }
};