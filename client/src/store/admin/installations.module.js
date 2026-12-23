import axios from "axios";
import authHeader from '../../services/auth-header';

export const installations = {
    namespaced: true,
    state: {
        instName: "",
        userName: "",
        instId: 0,
        isActive: false,
        channels: [],
        allInstallations: [],
        // keep track of channels associated with installations
        showChannels: false
    },
    actions: {
        // Active Installation Channel - On/Off
        updateActiveChannel: async (context, update) => {
            var url = `${window.location.protocol}//${window.location.host}/api/updateactivechannel`
            const { TagGroupID, InstId } = update
            let data = await axios.post(url, { TagGroupID: TagGroupID, InstId: InstId }, { headers: authHeader() })
            context.commit('updateActiveChannel', data.data)
        },
        // Get Avtive Channels for channels associated with installations using installation id
        GetInstChannels: async (context, id) => {
            var url = `${window.location.protocol}//${window.location.host}/api/getinstchannel/` + id
            let data = await axios.get(url, { headers: authHeader() })
            context.commit("setInstChannels", { data: data.data, channels: context.rootState.admin.channels });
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
        // delete installation action dispatched seperately from user save edit
        deleteInst: async (context, id) => {
            const url = `${window.location.protocol}//${window.location.host}/api/deleteinst/` + id
            let data = await axios.get(url, { headers: authHeader() })
        },
        // Update/insert messages associated with installation
        update: async (context, payload) => {
            const tagurl = `${window.location.protocol}//${window.location.host}/api/updatetts`
            await axios.post(tagurl, payload)
        },
        insert: async (context, payload) => {
            const tagurl = `${window.location.protocol}//${window.location.host}/api/inserttts`
            await axios.post(tagurl, payload)
        },
        addNewChannel: async (context, newChName) => {
            const tagurl = `${window.location.protocol}//${window.location.host}/api/addnewchannel`;
            let data = await axios.post(tagurl, { newChName: newChName });
            context.commit('listAllNewChannels', data.data);
        }
    },
    mutations: {
        setInstChannels: (state, payload) => {
            state.allInstallations = payload.data.installations.map(item => {
                return {
                    id: item.id,
                    name: item.name,
                    isActive: item.isActive,
                    instChannels: item.instChannels.map(chanitem => {
                        return {
                            TagGroupID: chanitem.TagGroupID,
                            TagName: chanitem.TagName
                        }
                    })
                };
            });

            state.instId = payload.data.installations[0].id;
            state.instName = payload.data.installations[0].name;
            state.isActive = payload.data.installations[0].isActive;
            state.userName = payload.data.username;
            state.channels = payload.channels;
            state.allInstallations[0].instChannels.length == 0 ? state.showChannels = false : state.showChannels = true;
        },
        changeInstallation(state, id) {
            state.instId = state.allInstallations.find(item => item.id === id).id;
            state.instName = state.allInstallations.find(item => item.id === id).name;
            state.isActive = state.allInstallations.find(item => item.id === id).isActive;
            state.allInstallations.find(item => item.id === id).instChannels.length == 0 ? state.showChannels = false : state.showChannels = true;
        },
        updateActiveChannel: (state, payload) => {
            var pos = state.allInstallations.map(item => item.id).indexOf(state.instId);
            state.allInstallations[pos].instChannels = payload.map(item => {
                return {
                    TagGroupID: item.TagGroupID,
                    TagName: item.TagName
                }
            })
        },
        listAllNewChannels: (state, payload) => {
            state.channels = payload.map(item => {
                return {
                    TagGroupID: item.TagGroupID,
                    TagName: item.TagName.replace("-", " ").replace(/\b\w/g, function (c) {
                        return c.toUpperCase();
                    })
                }
            })
        }
    }
};