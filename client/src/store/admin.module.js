import Axios from "axios";
import authHeader from '../services/auth-header';


export const admin = {
    namespaced: true,
    state: {
        results: [],
        channels: []
    },
    actions: {
        getmessages: async (context, mid) => {
            const url = 'https://localhost:8989/api/getmessagetts/' + mid
            let data = await Axios.get(url, { headers: authHeader() })
            context.commit('getmessages', data.data)
        },
        playmessage: async (context, mid) => {
            const url = 'https://localhost:8989/playtag/'

            const tagbody = {
                mid: mid
            }

            let { data } = await Axios.post(url, JSON.stringify(tagbody), {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json;charset=UTF-8',
                }, responseType: 'arraybuffer'
            })
            context.commit('playmessage', data)
        },
        // getchannels: async (context) => {
        //     const url = 'https://localhost:8989/api/channels'
        //     let data = await Axios.get(url, { headers: authHeader() })
        //     context.commit('getchannels', data.data)
        // }
    },
    mutations: {
        getmessages: (state, payload) => {
            state.results = payload
        },
        playmessage: (state, payload) => {
            window.AudioContext = window.AudioContext || window.webkitAudioContext;
            const audiocontext = new AudioContext();
            const source = audiocontext.createBufferSource();
            audiocontext.decodeAudioData(payload, buffer => {
                source.buffer = buffer;
                source.connect(audiocontext.destination);
                source.start(audiocontext.currentTime);
            });
        },
        // getchannels: (state, payload) => {
        //     state.channels = payload.map((a) => ({
        //         TagName: a.TagName.replace("-", " ").replace(/\b\w/g, function (c) {
        //             return c.toUpperCase();
        //         }),
        //         TagGroupID: a.TagGroupID,
        //     }));
        // }
    }
};