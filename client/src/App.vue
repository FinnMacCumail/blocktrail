<template>
  <div id="app">
    <Details></Details>
    <Results v-on="$listeners"></Results>
  </div>
</template>

<script>

import Details from "./components/Details.vue";
import Results from "./components/Results.vue";

//serach filter
const filter = {      
  search: "",
  tags: "",
  offset: 0
};

export default {
  name: "app",
  components: {
    Details,
    Results
  },
  data() {
    return {
      filter,
      results: [],      
      progressCount: 0,      
      bottomloading: false
    };
  },
  methods: {    
    scroll() {
    //console.log("store :" + this.$store.state.results)

      window.onscroll = () => {
        const bottomOfWindow =
          document.documentElement.scrollTop + window.innerHeight ===
          document.documentElement.offsetHeight;

        if (bottomOfWindow) {
         this.$store.commit('increment')
         if(this.$store.state.searchSpa) {
          this.$store.dispatch('callurl')  
         }
         else {
           this.$store.dispatch('callurl')
         }
        }
      };
    }    
  },
  created() {
    try {    
    this.$store.dispatch('GETVOICES')    
    } catch (err) {
      this.error = err
    }
  },
  mounted() {    
    this.scroll();        
  },
  beforeMount() {    
    this.$store.dispatch('callurl')
    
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
