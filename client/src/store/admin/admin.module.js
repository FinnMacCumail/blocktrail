import axios from "axios";
import authHeader from '../../services/auth-header';


export const admin = {
    namespaced: true,
    state: {
        results: [],
        channels: [],
        activeChannel: null,
        title: '',
        users: [],
        ddbcroles: []
    },
    actions: {
        // get tts messages on boardadmin load
        getmessages: async (context, mid) => {
            const url = `${window.location.protocol}//${window.location.host}/api/getmessagetts/` + mid
            let data = await axios.get(url, { headers: authHeader() })
            context.commit('getmessages', data.data)
        },
        // delete tts
        deletetts: async (context, mid) => {
            const url = `${window.location.protocol}//${window.location.host}/delpolly/` + mid
            let data = await axios.get(url, { headers: authHeader() })
        },
        // get all channels
        Getchannels: async (context) => {
            var url = `${window.location.protocol}//${window.location.host}/api/test/channels`
            var data = await axios.get(url)
            context.commit('getchannels', data.data)
        },
        
        // Get All users with Roles and any associated installations
        getusers: async (context) => {
            var url = `${window.location.protocol}//${window.location.host}/api/getusers`
            let data = await axios.get(url, { headers: authHeader() })
            context.commit('getusers', data)
        },
        // delete user
        deleteuser: async (context, id) => {
            const url = `${window.location.protocol}//${window.location.host}/api/deleteuser/` + id
            let data = await axios.get(url, { headers: authHeader() })
            context.dispatch("getusers")
        },
        // user create or edit 
        // installations has own property 'id' check - assigns 0 if undefined
        edituser: async (context, update) => {
            const { email, id, username, roles, installations } = update

            const instCheck = installations.map((item) => {
                if(!item.hasOwnProperty('id')) {
                    return { name: item.name, id: 0 }
                }
            })

            var url = `${window.location.protocol}//${window.location.host}/api/updateuser`
            return await axios.post(url, { id: id, email: email, username: username, roles: roles, installation: instCheck }, { headers: authHeader() }).then(
                response => { 
                    return Promise.resolve(response)
                },
                error => {
                    //context.commit('registerFailure');
                    return Promise.reject(error);
                })
        },
        getallroles: async(context) => {
            const url = `${window.location.protocol}//${window.location.host}/api/getallroles`;
            let { data } = await axios.get(url, { headers: authHeader() });
            console.log(data);
            context.commit('getallroles', data);
        }
    },
    mutations: {
        getmessages: (state, payload) => {
            state.results = payload
        },
        getchannels: (state, payload) => {
            state.channels = payload.map((a) => ({
                TagName: a.TagName.replace("-", " ").replace(/\b\w/g, function (c) {
                    return c.toUpperCase();
                }),
                TagGroupID: a.TagGroupID
            }));
            state.activeChannel = state.channels.reduce(function (res, obj) {
                return (obj.id < res.id) ? obj : res;
            });
            state.title = state.activeChannel.TagName.replace("-", " ").replace(/\b\w/g, function (c) {
                return c.toUpperCase();
            })
        },
        setActiveChannel(state, channel) {
            state.activeChannel = channel
            state.title = state.activeChannel.TagName.replace("-", " ").replace(/\b\w/g, function (c) {
                return c.toUpperCase();
            })
        },
        updateActive(state, payload) {
            state.channels = [...state.channels.map(item => item.TagGroupID !== payload.TagGroupID ? item : { ...item, ...payload })]
        },
        getusers(state, payload) {
            let userdata = payload.data.map(({ email, id, username, roles, installations }) => ({ email, id, username, roles: roles.map((item) => item.name), installations }))
            state.users = userdata
        },
        getallroles(state, payload) {
            // return payload;
            state.ddbcroles = payload;
        }
    }
};