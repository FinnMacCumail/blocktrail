<template>
<div>
 <select class="form-control chansel" @change="onChange($event.target.value)" v-model="selectValue">
          <option
            v-for="(selectValue, index) in selectValues"
            :value="selectValue"
            :key="index"
            :selected="selectValue === chanid"
          >{{ displayValues[index] }}</option>          
    </select>     
     <div v-if="this.error" style="color:red;">Please select a channel.</div>
</div>
</template>

<script>

// This is the Child of Users

export default {
  name: 'selectChannel',
  data() {
    return {
      selectValues:  ["love", "adverts", "tales", "hello-world", "memorials", "poetry", "shout-out", "faith"],      
      displayValues: ["Love", "Adverts", "Tales", "Hello World", "Memorials", "Poetry", "Shout Out", "Faith"],      
      selectValue: ''
    }
  },
  props: {
    selectedUserRating: {
      type: String,
      required: false
    },
    error:{
      type: Boolean
    } 
  },
  mounted() {
       this.selectValue = this.selectedUserRating
  },
  computed: {
      chanid() {
          return this.selectValue
      }
  },
  methods: {
      onChange(value) {

      this.$parent.$emit('ratingUpdated', value);
  }

}
}

</script>

<style>
.chansel {
   text-align: left;
}
</style>
