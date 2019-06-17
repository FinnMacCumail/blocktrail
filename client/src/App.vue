<template>
  <div id="app">
    <!-- <Menudll></Menudll> -->
    <Details :filter="filter" @click-search="search"></Details>
    <Results :Results="results" @refresh="search"></Results>
  </div>
</template>

<script>
const Qs = require("qs");
//import Menudll from "./components/Menudll.vue";
import Details from "./components/Details.vue";
import Results from "./components/Results.vue";

const filter = {
  table: "coinbase_messages",
  unique: true,
  transaction: "",
  annotated: "",
  search: "",
  tags: "",
  offset: 0
};

export default {
  name: "app",
  components: {
    // Menudll,
    Details,
    Results
  },
  data() {
    return {
      filter,
      results: [],
      resultsCount: 0,
      progressCount: 0,
      autoreview: false,
      loading: false,
      bottomloading: false
    };
  },
  methods: {
    search() {
      this.results = [];
      this.filter.offset = 0;
      this.progressCount = 0;
      const filter = JSON.parse(JSON.stringify(this.filter));
      if (filter.transaction == "") filter.transaction = undefined;
      if (filter.search == "") filter.search = undefined;

      if (filter.search) {
        filter.search = this.encodeHexString(filter.search);
      }

      filter.tags = this.filter.tags
        .split(",")
        .map(x => x.trim())
        .filter(x => x != "");

      // out vue interface sets the value of some properties to "undefined"
      // instead of undefined. Fix this here.
      // for (key in filter) {
      //   if (filter[key] == "undefined") filter[key] = undefined;
      // }

      const url = `${window.location.protocol}//${
        window.location.host
      }/api/datatables/search.htm?${Qs.stringify(filter)}`;
      // fetch(url, { method: 'get', headers: getAuthHeaders() })

      this.loading = true;

      fetch(url, {
        method: "get",

        headers: new Headers({
          "Content-Type": "application/json",
          Accept: "application/json"
        })
      })
        //
        .then(res => res.json())
        .then(json => {
          // console.log("search results")
          // console.log(json)

          json.forEach(obj => {
            // console.log(obj.utf8_data)
            obj.expanded = false;
            // if (dataCounts.hasOwnProperty(obj.data_hash)) {
            // 	obj.count = dataCounts[obj.data_hash]
            // }
            obj.displayData = obj.utf8_data;
            if (obj.format) {
              this.formatUTF8(obj);
            }
            obj.tags = this.decodeTagString(obj.tags);
          });
          this.loading = false;
          this.progressCount = parseInt(this.filter.offset) + json.length;
          // app.results = json

          this.results = [...this.results, ...json];
          console.log(this.results);
        });

      this.filter.offset++;
      // console.log(this.filter.offset)

      const bottomOfWindow =
        document.documentElement.scrollTop + window.innerHeight ===
        document.documentElement.offsetHeight;
      if (this.bottomOfWindow) {
        this.scroll();
      }
    },
    scroll() {
      window.onscroll = () => {
        const bottomOfWindow =
          document.documentElement.scrollTop + window.innerHeight ===
          document.documentElement.offsetHeight;

        if (bottomOfWindow) {
          filter.offset++;

          const url = `${window.location.protocol}//${
            window.location.host
          }/api/datatables/search.htm?${Qs.stringify(filter)}`;
          this.bottomloading = true;
          fetch(url, {
            method: "get",

            headers: new Headers({
              "Content-Type": "application/json",
              Accept: "application/json"
            })
          })
            //
            //fetch(url)
            .then(res => res.json())
            .then(json => {
              this.progressCount = parseInt(this.filter.offset) + json.length;
              json.forEach(obj => {
                // console.log(obj.utf8_data)
                obj.expanded = false;
                // if (dataCounts.hasOwnProperty(obj.data_hash)) {
                // 	obj.count = dataCounts[obj.data_hash]
                // }
                obj.displayData = obj.utf8_data;
                if (obj.format) {
                  this.formatUTF8(obj);
                }
                obj.tags = this.decodeTagString(obj.tags);
                // console.log(obj.id)
              });
              this.results = [...this.results, ...json];
              this.bottomloading = false;
            });
        }
      };
    },
    commaFormatNumber(x) {
      return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    },
    encodeHexString(string) {
      let encoded = "";
      for (let i = 0; i < string.length; i++) {
        encoded += string.charCodeAt(i).toString(16);
      }
      return encoded;
    },
    formatUTF8(result) {
      if (result.displayData.length < 20) return;

      if (result.format) {
        let formatted = "";
        for (let i = 0; i < result.displayData.length; i += 20) {
          formatted += `${result.displayData.slice(i, i + 20)}\n`;
        }
        result.displayData = formatted;
      }
    },

    encodeTagsString(tags) {
      return `,${tags
        .split(",")
        .map(x => x.trim())
        .filter(x => x != "")
        .join(",")},`;
    },

    decodeTagString(string) {
      return string
        .split(",") // replace ','
        .join(", ") // with ', '
        .replace(/^, /, "") // remove leading ', '
        .replace(/, $/, ""); // remove trailing ', '
    },
    hex_to_ascii(str1) {
      const hex = str1.toString();
      let str = "";
      for (let n = 0; n < hex.length; n += 2) {
        str += String.fromCharCode(parseInt(hex.substr(n, 2), 16));
      }
      return str;
    }
  },
  mounted() {
    this.scroll(this.results);
  },
  beforeMount() {
    this.search();
  }
};
</script>

<style>
body {
  /* background: #fff url("/img/header-back.png") repeat; */
  background: #5cb85c;
  border-top-color: rgb(51, 51, 51);
  
}
.card-header {
  padding: 0px;
}
.data {
  margin-left: -15px;
  margin-right: -15px;
  margin-top: -14px;
}

.card-header {
  padding-left: 12px;
  padding-right: 12px;
  padding-top: 10px;
}

</style>
