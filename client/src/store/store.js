import Vuex from 'vuex'
import Vue from 'vue'

Vue.use(Vuex)

const Qs = require("qs");

export default new Vuex.Store({

  state: {
    filter: {
      search: "",
      tags: "",
      offset: 0
    },
    results: [],
    progressCount: 0,
    bottomloading: false
  },

  getters: {
    
  },  
  mutations: {
    setResults(state, json) {
     // state.results = []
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
    updatesearch(state, searchval) {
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
      console.log(state.filter.offset)
      if(state.filter.offset == 0) {
        state.filter.offset = 2
      }
      else {
        state.filter.offset++
      }
    }
    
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
      })                        
    }
  }

});

function commaFormatNumber(x) {
  return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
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

// function encodeTagsString(tags) {
//   return `,${tags
//       .split(",")
//       .map(x => x.trim())
//       .filter(x => x != "")
//       .join(",")},`;
// }

function decodeTagString(string) {
  return string
      .split(",") // replace ','
      .join(", ") // with ', '
      .replace(/^, /, "") // remove leading ', '
      .replace(/, $/, ""); // remove trailing ', '
}

function hex_to_ascii(str1) {
  const hex = str1.toString();
  let str = "";
  for (let n = 0; n < hex.length; n += 2) {
      str += String.fromCharCode(parseInt(hex.substr(n, 2), 16));
  }
  return str;
}
