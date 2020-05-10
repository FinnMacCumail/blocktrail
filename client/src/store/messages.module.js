//Vue.use(Vuex)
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
            offset: 0,
            chanId: 0
        },
        results: [],
        // need to check if below property is redudant!
        progressCount: 0,
        aws: [],
        //chanSelectValues: ["1", "2", "3", "4", "5", "6", "7", "8"],
        chanSelectValues: [],
        //chanDisplayValues: ["Love", "Adverts", "Tales", "Hello World", "Memorials", "Poetry", "Shout Out", "Faith"],
        chanDisplayValues: [],
        channels: [],
        searchSpa: true,
        language: lang.countries.map(a => a.Language),
        displayName: lang.countries.map(a => a.DisplayName),
        countryCode: lang.countries.map(a => a.CountryCode)
    },
    getters: {
        getaws: state => {
            return state.aws
        },
        // getLangCodes: state => {
        //     return [... new Set(state.aws.map(data => data.LanguageCode))]
        // }
    },
    mutations: {
        setResults(state, json) {
            state.searchSpa = true
            json.forEach(obj => {
                obj.expanded = false;
                obj.displayData = obj.utf8_data;
                if (obj.format) {
                    formatUTF8(obj);
                }
                obj.tags = decodeTagString(obj.tags);
            });
            state.progressCount = parseInt(state.filter.offset) + json.length;
            state.results = [...state.results, ...json];
        },
        setChanResults(state, json) {
            console.log("json ", json)
            json.forEach(obj => {
                obj.expanded = false
                obj.displayData = sanitize(obj.SSML, {
                    allowedTags: [],
                    allowedAttributes: {
                        'a': ['href']
                    },
                    //allowedIframeHostnames: ['www.youtube.com']
                });
            });
            state.progressCount = parseInt(state.filter.offset) + json.length;
            state.results = [...state.results, ...json];
        },
        GETVOICES: (state, payload) => {
            state.aws = payload
        },
        getchannels: (state, payload) => {
            state.channels = payload.map((a) => ({
                TagName: a.TagName.replace("-", " ").replace(/\b\w/g, function (c) {
                    return c.toUpperCase();
                }),
                TagGroupID: a.TagGroupID,
            }));
        },
        updatesearch(state, searchval) {
            state.filter.searchstr = searchval
            state.filter.search = encodeHexString(searchval)
        },
        updatetags(state, tagval) {
            state.filter.tags = tagval
        },
        // if payload string not Empty searchSpa & state.filter.chanId set
        clearsearch(state, payload) {
            state.filter.offset = 0
            state.results = []
            if (payload) {
                state.filter.searchstr = ""
                state.filter.tags = ""
                state.searchSpa = false,
                state.filter.chanId = payload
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
        PLAY: (state, payload) => {
            window.AudioContext = window.AudioContext || window.webkitAudioContext;
            const audiocontext = new AudioContext();
            const source = audiocontext.createBufferSource();
            audiocontext.decodeAudioData(payload, buffer => {
                source.buffer = buffer;
                source.connect(audiocontext.destination);
                source.start(audiocontext.currentTime);
            });
        }
    },

    actions: {
        callurl(context) {            
              var url = `${window.location.protocol}//${window.location.host}/api/datatables/search?${Qs.stringify(context.state.filter)}`;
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
        PLAY: async (context, payload) => {
            const url = `${window.location.protocol}//${window.location.host}/api/play`

            const body = {
                voicedId: payload.VoiceId.replace(/[\u0300-\u036f]/g, ""),
                data: payload.SSML ? payload.SSML : "<speak>" + payload.displayData + "</speak>"
            };

            let { data } = await axios.post(url, JSON.stringify(body), {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json;charset=UTF-8',
                }, responseType: 'arraybuffer'
            })
            context.commit('PLAY', data)
        },
        SAVE: async ({ state, dispatch }, payload) => {
            const tagurl = `${window.location.protocol}//${window.location.host}/api/savetags`
            await axios.post(tagurl, payload)
            //call to savetags is made but no mutation of state?
            // need to investigate how saved state is reflected in UI?
        },
        GETVOICES: async (context) => {
            var url = `${window.location.protocol}//${window.location.host}/api/awsdll`
            var data = await axios.get(url)
            context.commit('GETVOICES', data.data.Voices)
        },
        Getchannels: async (context) => {
            var url = `${window.location.protocol}//${window.location.host}/api/test/channels`
            var data = await axios.get(url)
            context.commit('getchannels', data.data)
        },
        chanSearch: async  (context, payload)  =>  {
            var url = `${window.location.protocol}//${window.location.host}/api/listchannels?taggroupid=` + context.state.filter.chanId + `&offset=` + context.state.filter.offset
            var data = await axios.get(url)
            console.log("data.data", data.data)
            context.commit('setChanResults', data.data)
        }
    }
}

function encodeHexString(string) {
    let encoded = "";
    for (let i = 0; i < string.length; i++) {
        encoded += string.charCodeAt(i).toString(16);
    }
    return encoded;
}

function formatUTF8(result) {
    if (result.displayData.length < 20) return;
    if (result.format) {
        let formatted = "";
        for (let i = 0; i < result.displayData.length; i += 20) {
            formatted += `${result.displayData.slice(i, i + 20)}\n`;
        }
        result.displayData = formatted;
    }
}


function decodeTagString(string) {
    return string
        .split(",") // replace ','
        .join(", ") // with ', '
        .replace(/^, /, "") // remove leading ', '
        .replace(/, $/, ""); // remove trailing ', '
}


// function encodeTagsString(tags) {
//   return `,${tags
//       .split(",")
//       .map(x => x.trim())
//       .filter(x => x != "")
//       .join(",")},`;
// }

// function hex_to_ascii(str1) {
//   const hex = str1.toString();
//   let str = "";
//   for (let n = 0; n < hex.length; n += 2) {
//     str += String.fromCharCode(parseInt(hex.substr(n, 2), 16));
//   }
//   return str;
// }


// function commaFormatNumber(x) {
//   return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
// }
