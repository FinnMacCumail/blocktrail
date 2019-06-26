<template>
  <div>
    <div class="row rowtop">
      <div class="col-md-3">
        <!-- <select class="custom-select" id="tag-choice">
          <option value="1">Love</option>
          <option value="2">Adverts</option>
          <option value="3">Tales</option>
          <option value="4">Hello World</option>
          <option value="5">Memorials</option>
          <option value="6">Poetry</option>
          <option value="7">Shout Out</option>
          <option value="8">Faith</option>
        </select> -->
        <select class="form-control" @change="onChange($event.target.value)" v-model="selectValue">
          <option
            v-for="(selectValue, index) in selectValues"
            :value="selectValue"
            :key="index"
            :selected="selectValue === chanid"
          >{{ displayValues[index] }}</option>          
    </select>
      </div>
    </div>

    <chanresult
      v-for="result in chanresults"
      :resultdata="result"
      :key="result.MID"
      :is-selected="selectedItem"
      @selected="handleSelected($event)"
      :id="'r' + result.MID"
    ></chanresult>
  </div>
</template>

<script>
// Imports
import chanresult from "./chanresult.vue";

const filter = {
  taggroupid: "",
  offset: 0
};

export default {
  data() {
    return {
      filter,
      chanid: 1,
      chanresults: [],
      selectedItem: null,
      offset: 0,
      progressCount: 0,
      loading: false,
      bottomloading: false,
      selectChannel: '1',
      selectValues:  ["1", "2", "3", "4", "5", "6", "7", "8"],      
      displayValues: ["Love", "Adverts", "Tales", "Hello World", "Memorials", "Poetry", "Shout Out", "Faith"],      
      selectValue: '1'
    };
  },
  components: {
    chanresult
  },
  methods: {
    getlist() {
      this.filter.offset = 0;
      this.filter.taggroupid = this.selectValue
      const filter = JSON.parse(JSON.stringify(this.filter));
      console.log("console log called from getlist");

      //var url = `${window.location.protocol}//${window.location.host}/listtags?${Qs.stringify(filter)}`

      var gettts = `${window.location.protocol}//${window.location.host}/api/listtags/` + this.selectValue

      fetch(gettts, {
        method: "get",
        headers: new Headers({
          "Content-Type": "application/json",
          Accept: "application/json"
        })
      })
        //
        .then(res => res.json())
        .then(json => {
          json.forEach(obj => {
            obj.expanded = false;
            obj.displaydata = this.$sanitize(obj.SSML).replace(
              /(<([^>]+)>)/gi,
              ""
            );
          });

          this.chanresults = [...this.chanresults, ...json];
          this.filter.offset++;

          const bottomOfWindow =
            document.documentElement.scrollTop + window.innerHeight ===
            document.documentElement.offsetHeight;
          if (this.bottomOfWindow) {
            this.scroll();
          }
        });
      },
      onChange(value) {
      this.filter.offset = 0
      this.selectValue = value;
      this.getlist()
    },
    handleSelected(mid) {
      if (this.selectedItem) {
        if (this.selectedItem == mid) {
          this.selectedItem = null;
          this.$scrollTo("#" + "r" + mid, 500, { container: "body" });
        } else {
          this.selectedItem = mid;
          this.$scrollTo("#" + "r" + mid, 500, { container: "body" });
        }
      } else {
        this.selectedItem = mid;
        this.$scrollTo("#" + "r" + mid, 500, { container: "body" });
      }
    },
    scroll() {
      window.onscroll = () => {
        const bottomOfWindow =
          document.documentElement.scrollTop + window.innerHeight ===
          document.documentElement.offsetHeight;

        if (bottomOfWindow) {
          this.filter.offset++;

          var url =
            `${window.location.protocol}//${
              window.location.host
            }/api/listtags?${Qs.stringify(filter)}`
          this.bottomloading = true;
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
              json.forEach(obj => {
                obj.expanded = false;
                obj.displaydata = this.$sanitize(obj.SSML).replace(
                  /(<([^>]+)>)/gi,
                  ""
                );
              });

              this.chanresults = [...this.chanresults, ...json];
              console.log(this.chanresults);
            });
        }
      };
    }
  },
  mounted() {
    this.getlist("1");
  }
};
</script>

<style>
</style>
