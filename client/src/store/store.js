import Vuex from 'vuex'
import Vue from 'vue'
import axios from 'axios'

Vue.use(Vuex)

const Qs = require("qs");

export const store = new Vuex.Store({

  state: {
    filter: {
      search: "",
      searchstr : "",
      tags: "",
      offset: 0
    },
    results: [],
    progressCount: 0,
    aws: [],

    selectValues:  ["Chinese Mandarin","Danish", "Dutch", "Australian English", "British English", "Indian English", "US English", "Welsh English", "French", "Canadian French", "German", "Indian English", "Icelandic", "Italian", "Japanese", "Korean", "Norwegian", "Polish", "Portuguese", "Brazilian Portuguese", "Romanian", "Russian", "Castilian Spanish", "Mexican Spanish", "US Spanish", "Swedish", "Welsh"],
    DisplayValues: ["Chinese Mandarin","Danish", "Dutch", "English, Australian", "English, British", "English, Indian", "English, US", "English, Welsh", "French", "French, Canadian", "German", "Hindi", "Icelandic", "Italian", "Japanese", "Korean", "Norwegian", "Polish", "Portuguese", "Portuguese, Brazilian", "Romanian", "Russian", "Spanish, Castilian", "Spanish, Mexican", "Spanish, US", "Swedish", "Welsh"],

    secondarySelectValues: ['Geraint'],
    LanguageName: '',
    //VoiceSelect: this.Polly.VoiceId,
    VoiceSelect: '',
    selectValue: 'British English'
  },
  getters: {
    getaws: state => {
      return state.aws
    }
  },
  mutations: {
    setResults(state, json) {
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
    GETVOICES: (state, payload) => {
      state.aws = payload     
    },
    updatesearch(state, searchval) {
      state.filter.searchstr = searchval
      state.filter.search = encodeHexString(searchval)
    },
    updatetags(state, tagval) {
      state.filter.tags = tagval
    },
    clearsearch(state) {
      state.filter.offset = 0
      state.results = []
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
    },
  },
  
  actions: {
    callurl(context) {
      return new Promise((resolve, reject) => {
        const url = `${window.location.protocol}//${
          window.location.host
          }/api/datatables/search.htm?${Qs.stringify(context.state.filter)}`;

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
        //console.log(err)
        reject()
      })
    },
    PLAY: async (context, payload) => {
      const url = `${window.location.protocol}//${window.location.host}/api/play`
      const body = {
        voicedId: payload.VoiceId.replace(/[\u0300-\u036f]/g, ""),
        data: payload.SSML
      };

      let { data } = await axios.post(url, JSON.stringify(body), {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json;charset=UTF-8',
        }, responseType: 'arraybuffer'
      })
      context.commit('PLAY', data)
    },
    SAVE: async  ({state, dispatch},  payload) => {
      const tagurl = `${window.location.protocol}//${window.location.host}/api/savetags`
      //state.results = []
      await axios.post(tagurl, payload)
      //await dispatch('callurl')
    },
    GETVOICES: async (context) => {
      var url = `${window.location.protocol}//${window.location.host}/api/awsdll`
      var data = await axios.get(url)
      context.commit('GETVOICES', data.data.Voices)
      //console.log(data.data.Voices)
    }
  }

  })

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
