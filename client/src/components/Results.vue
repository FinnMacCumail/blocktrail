<template>
  <div id="results">
    <result v-for="result in Results" :resultdata="result" :key="result.transaction_hash" :is-selected="selectedItem" @selected="handleSelected($event)"></result>
   </div>
</template>

<script>

import Result from "./Result.vue";

export default {
  name: "Results",
  components: {
    Result
  },
  props: ['Results'],
  data() {
    return {
    selectedItem: null
    }
  },
  methods: {
    handleSelected (transaction_hash) {
      if(this.selectedItem) {
        if(this.selectedItem == transaction_hash)
        {
          this.selectedItem = null;
          console.log("true")
        }
        else {
          this.selectedItem = transaction_hash;
          console.log("false")
        }
        
      }
      else {
        this.selectedItem = transaction_hash;
      }
      
    }
  }
};

</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
</style>
