<template>
  <div id="temp">
    <Details></Details>
    <Results v-on="$listeners"></Results>    
  </div>
</template>

<script>

import Details from "@/components/Details.vue";
import Results from "@/components/Results.vue";

export default {
  name: "home",
  components: {
    Details,
    Results
  },
  methods: {    
    scroll() {
      window.onscroll = () => {
        const bottomOfWindow =
          document.documentElement.scrollTop + window.innerHeight ===
          document.documentElement.offsetHeight;

        if (bottomOfWindow) {
         this.$store.commit('messages/increment')
         if(this.$store.state.messages.searchSpa) {
          this.$store.dispatch('messages/callurl')  
         }
         else {
           this.$store.dispatch('messages/callurl')
         }
        }
      };
    }    
  },
  created() {
    try {    
    this.$store.dispatch('messages/GETVOICES')    
    } catch (err) {
      this.error = err
    }
    try {    
    this.$store.dispatch('messages/Getchannels')    
    } catch (err) {
      this.error = err
    }
  },
  mounted() {    
    this.scroll();        
  },
  beforeMount() {    
    this.$store.dispatch('messages/callurl')
    
  }
};
</script>

<style>
body {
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
