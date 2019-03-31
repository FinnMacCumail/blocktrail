<template>
  <div id="results">
    <result v-for="(result,index) in Results" :resultdata="result" :key="index"></result>
   </div>
</template>

<script>

import Result from "./Result.vue";

export default {
  name: "Results",
  components: {
    Result
  },
  props: ['Results']

};

</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
</style>
