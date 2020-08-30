import axios from "axios";
import authHeader from '../../services/auth-header';


export const admin = {
    namespaced: true,
    state: {
        results: [],
        channels: [],
        activeChannel: null,
        title: '',
        users: []
    },
    actions: {
        // get tts messages on boardadmin load
        getmessages: async (context, mid) => {
            const url = 'https://localhost:8989/api/getmessagetts/' + mid
            let data = await axios.get(url, { headers: authHeader() })
            context.commit('getmessages', data.data)
        },
        deletetts: async (context, mid) => {
            const url = 'https://localhost:8989/delpolly/' + mid
            let data = await axios.get(url, { headers: authHeader() })
        },
        Getchannels: async (context) => {
            var url = `${window.location.protocol}//${window.location.host}/api/test/channels`
            var data = await axios.get(url)
            context.commit('getchannels', data.data)
        },
        // Get Avtive Channels of the channel using installation id
        GetInstChannels: async (context, id) => {
            var url = `${window.location.protocol}//${window.location.host}/api/getinstchannel/` + id
            let data = await axios.get(url, { headers: authHeader() })
            return data.data
        },
        // Active Installation Channel - On/Off
        updateActiveChannel: async (context, update) => {
            var url = `${window.location.protocol}//${window.location.host}/api/updateactivechannel`
            const { TagGroupID, InstId } = update
            axios.post(url, { TagGroupID: TagGroupID, InstId: InstId }, { headers: authHeader() })
           // context.commit('updateActive', update)
        },
        // Get All users with Roles and any associated installations
        getusers: async (context) => {
            var url = `${window.location.protocol}//${window.location.host}/api/getusers`
            let data = await axios.get(url, { headers: authHeader() })
            context.commit('getusers', data)
        },
        deleteuser: async (context, id) => {
            const url = `${window.location.protocol}//${window.location.host}/api/deleteuser/` + id
            let data = await axios.get(url, { headers: authHeader() })
            context.dispatch("getusers")
        },
        // update user 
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
        // IsActive Toggle Installation - On/Off 
        updateins: async (context, ins) => {
            const { id, isActive } = ins
            var url = `${window.location.protocol}//${window.location.host}/api/updateins`;
            await axios.post(url, { id: id, isActive: isActive }, { headers: authHeader() }).then(
                response => { 
                    return Promise.resolve(response)
                },
                error => {
                    //context.commit('registerFailure');
                    return Promise.reject(error);
                })
        },
        deleteInst: async (context, id) => {
            const url = `${window.location.protocol}//${window.location.host}/api/deleteinst/` + id
            let data = await axios.get(url, { headers: authHeader() })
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
                TagGroupID: a.TagGroupID,
                Active: a.Active
            }));
            state.activeChannel = state.channels.reduce(function (res, obj) {
                return (obj.id < res.id) ? obj : res;
            });
            state.title = state.activeChannel.TagName
        },
        setActiveChannel(state, channel) {
            state.activeChannel = channel
            state.title = state.activeChannel.TagName
        },
        updateActive(state, payload) {
            state.channels = [...state.channels.map(item => item.TagGroupID !== payload.TagGroupID ? item : { ...item, ...payload })]
        },
        getusers(state, payload) {
            let userdata = payload.data.map(({ email, id, username, roles, installations }) => ({ email, id, username, roles: roles.map((item) => item.name), installations }))
            state.users = userdata
        }
    }
};