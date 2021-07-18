import axios from "axios";
import authHeader from '../../services/auth-header';

export const newinstallations = {
    namespaced: true,
    state: {
        username: "",
        allinstallations: [],
        activeinstallationid: 0,
        showChannels: false
    },
    getters: {
        getActiveInst: (state) => (id) => {
            // getter is called twice, the first time the async api call hasn't populated state, therefore need to check length of allinstallations in tenery expression
            const getval = state.allinstallations.length > 0 ? state.allinstallations.find(inst => inst.installationid === id).isinstallationactive : "";
            return getval;
        }
    },
    actions: {
        userinstallations: async (context, id) => {
            var url = `${window.location.protocol}//${window.location.host}/api/userinstallations/` + id
            let data = await axios.get(url, { headers: authHeader() })
            context.commit("setinstchannels", { data: data.data });
        },
        // set active state of installation
        activeinstallationupdate: async (context, ins) => {
            const { id, isActive } = ins
            var url = `${window.location.protocol}//${window.location.host}/api/updateins`;
            await axios.post(url, { id: id, isActive: isActive }, { headers: authHeader() }).then(
                response => {
                    return Promise.resolve(response)
                },
                error => {
                    return Promise.reject(error);
                });
            context.commit("activeinstallationupdate", { id, isActive });
        },
    },
    mutations: {
        setinstchannels: (state, payload) => {
            state.username = payload.data.username;
            state.allinstallations = payload.data.installations.map(installation => {
                return {
                    installationid: installation.id,
                    installationName: installation.name,
                    isinstallationactive: installation.isActive,
                    userinstchannels: installation.userinstchannels.map(uic => {
                        return {
                            channelid: uic.id,
                            channelname: uic.channelname,
                        }
                    })
                }
            });
            state.activeinstallationid = payload.data.installations[0].id;
        },
        activeinstallationSet: (state, id) => {
            state.activeinstallationid = id;
        },
        activeinstallationupdate: (state, payload) => {
            const { id, isActive } = payload;
            var foundIndex = state.allinstallations.findIndex(x => x.installationid === id);
            state.allinstallations[foundIndex].isinstallationactive =  isActive;
        }
    }
}