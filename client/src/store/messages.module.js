import axios from 'axios'
const Qs = require("qs");
const sanitize = require('sanitize-html')
const lang = require('../models/countries')

export const messages = {
    namespaced: true,
    state: {
        filter: {
            search: "",
            searchstr: "",
            tags: "",
            offset: 0
        },
        results: [],
        aws: [],
        channels: [],
        searchSpa: 0,
        language: lang.countries.map(a => a.Language),
        displayName: lang.countries.map(a => a.DisplayName),
        countryCode: lang.countries.map(a => a.CountryCode)
    },
    getters: {
        getaws: state => {
            return state.aws
        },
        getresult: (state) => (rownum) => {
            return state.results.find(item => item.rownum === parseInt(rownum));
        },
        getinstallationid: state => { return state.results[0].installationid }
    },
    mutations: {
        setResults(state, json) {
            state.searchSpa = 0
            json.forEach(obj => {
                obj.displayData = obj.utf8_data
            });            

            state.results = [...state.results, ...json];
        },
        setChanResults(state, json) {
            json.forEach(obj => {
                obj.displayData = obj.utf8_data;
            });            
            state.results = [...state.results, ...json];
        },
        GETVOICES: (state, payload) => {
            state.aws = payload
        },
        getchannels: (state, payload) => {
            state.channels = payload.map((a) => ({
                channelname: a.channelname.replace("-", " ").replace(/\b\w/g, function (c) {
                    return c.toUpperCase();
                }),
                id: a.id,
            }));
        },
        updatesearch(state, searchval) {
            state.filter.searchstr = searchval
            state.filter.search = encodeHexString(searchval)
        },
        updatetags(state, tagval) {
            state.filter.tags = tagval
        },
        // if payload string empty then a search performed else channels listed and search filters reset
        clearsearch(state, payload) {
            state.filter.offset = 0
            state.results = []
            if (payload) {
                state.filter.search = ""
                state.filter.searchstr = ""
                state.filter.tags = ""                
                state.searchSpa = payload
            }
        },
        increment(state) {
            if (state.filter.offset == 0) {
                state.filter.offset = 2
            }
            else {
                state.filter.offset++
            }
        },
        play: (state, payload) => {
            window.AudioContext = window.AudioContext || window.webkitAudioContext;
            const audiocontext = new AudioContext();
            const source = audiocontext.createBufferSource();
            audiocontext.decodeAudioData(payload, buffer => {
                source.buffer = buffer;
                source.connect(audiocontext.destination);
                source.start(audiocontext.currentTime);
            });
        },
        updatechannels: (state, payload) => {
            let arrayposition = state.results.map(item => item.transaction_hash).indexOf(payload.transaction_hash);
            let retrievedCh = state.channels.find(e => e.id === parseInt(payload.chanid));
            state.results[arrayposition].awsmessage.channelname = retrievedCh.channelname;
            state.results[arrayposition].awsmessage.channelid = retrievedCh.id;
        },
        updatesuccess: (state, payload) => {
            let arrayposition = state.results.map(item => item.rownum).indexOf(payload.rownum);
            state.results[arrayposition].awsmessage.channelid = payload.awsmessage.channelid;
            state.results[arrayposition].awsmessage.voiceid = payload.awsmessage.voiceid;
            state.results[arrayposition].awsmessage.channelname = payload.awsmessage.channelname;
            if (payload.annotations !== null) {
                state.results[arrayposition].annotations = [...payload.annotations];
            }

            Vue.$toast("Successful update!", {
                transition: "Vue-Toastification__slideBlurred"
            });
        }
    },

    actions: {
        search(context) {            
              var url = `${window.location.protocol}//${window.location.host}/api/search?${Qs.stringify(context.state.filter)}`;
                return new Promise((resolve) => {
                    // fetch(url, { method: 'get', headers: getAuthHeaders() })
                    fetch(url, {
                        method: "get",
                        headers: new Headers({
                            "Content-Type": "application/json",
                            Accept: "application/json"
                        })
                    })
                        //
                        .then(res => res.json())
                        .then(response => {
                            context.commit('setResults', response);
                        });
                    resolve()
                }).catch(reject => {
                    // need to check redundancy of reject()
                    reject()
                })
        },
        chanSearch: async (context, installationid) => {
            // installationid retreived from getter then sent as payload
            var url = `${window.location.protocol}//${window.location.host}/api/listchannels?instchannelid=` + context.state.searchSpa + `&offset=` + context.state.filter.offset + `&installationid=` + installationid;
            var data = await axios.get(url)
            context.commit('setChanResults', data.data)
        },
        PLAY: async (context, payload) => {
            const url = `${window.location.protocol}//${window.location.host}/api/play`

            const ssml = payload.SSML ? payload.SSML : "<speak>" + payload.displayData + "</speak>"
            let stripval = ssml.split('').filter(x => 31 < x.charCodeAt(0)).join('');

            const body = {
                voicedId: payload.VoiceId.replace(/[\u0300-\u036f]/g, ""),
                data: stripval
            };

            let { data } = await axios.post(url, JSON.stringify(body), {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json;charset=UTF-8',
                }, responseType: 'arraybuffer'
            })
            context.commit('PLAY', data)
        },
        update: async (context, payload) => {
            const tagurl = `${window.location.protocol}//${window.location.host}/api/updatetts`
            await axios.post(tagurl, payload)            
        },
        insert: async (context, payload) => {
            const tagurl = `${window.location.protocol}//${window.location.host}/api/inserttts`
            await axios.post(tagurl, payload)
        },
        GETVOICES: async (context) => {
            var url = `${window.location.protocol}//${window.location.host}/api/awsdll`
            var data = await axios.get(url)
            context.commit('GETVOICES', data.data.Voices)
        },
        // get channels for the associated installation
        getchannels: async (context) => {
            var url = `${window.location.protocol}//${window.location.host}/api/getinstchannels`
            var data = await axios.get(url)
            context.commit('getchannels', data.data)
        },
    }
}

function encodeHexString(string) {
    let encoded = "";
    for (let i = 0; i < string.length; i++) {
        encoded += string.charCodeAt(i).toString(16);
    }
    return encoded;
}

function decodeTagString(string) {
    return string
        .split(",") // replace ','
        .join(", ") // with ', '
        .replace(/^, /, "") // remove leading ', '
        .replace(/, $/, ""); // remove trailing ', '
}
