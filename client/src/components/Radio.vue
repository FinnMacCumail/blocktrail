<template>
<section class="content">
      <form >
        <div class="custom-control custom-radio custom-control-inline">
          <input class="custom-control-input" type="radio" id="onestar" value="love" v-model="userRating">
          <label class="custom-control-label" for="onestar">Love</label>
        </div>
         <div class="custom-control custom-radio custom-control-inline">
          <input class="custom-control-input" type="radio" id="twostars" value="adverts" v-model="userRating">
          <label class="custom-control-label" for="twostars">Adverts</label>
         </div>
         <div class="custom-control custom-radio custom-control-inline">
          <input class="custom-control-input" type="radio" id="threestars" value="tales" v-model="userRating">
          <label class="custom-control-label" for="threestars">Tales</label>
        </div>
         <div class="custom-control custom-radio custom-control-inline">
          <input class="custom-control-input" type="radio" id="fourstars" value="hello-world" v-model="userRating">
          <label class="custom-control-label" for="fourstars">Hello World</label>
         </div>
         <div class="custom-control custom-radio custom-control-inline">
          <input class="custom-control-input" type="radio" id="fivestars" value="memorials" v-model="userRating">
          <label class="custom-control-label" for="fivestars">Memorials</label>
         </div>
         <div class="custom-control custom-radio custom-control-inline">
          <input class="custom-control-input" type="radio" id="fivestars" value="poetry" v-model="userRating">
          <label class="custom-control-label" for="fivestars">Poetry</label>
         </div>
         <div class="custom-control custom-radio custom-control-inline">
          <input class="custom-control-input" type="radio" id="fivestars" value="shout-out" v-model="userRating">
          <label class="custom-control-label" for="fivestars">Shout Out</label>
         </div>
         <div class="custom-control custom-radio custom-control-inline">
          <input class="custom-control-input" type="radio" id="fivestars" value="faith" v-model="userRating">
          <label class="custom-control-label" for="fivestars">Faith</label>
        </div>
      </form>
      <div v-if="this.error" style="color:red;">Please select a channel.</div>
    </section>
</template>

<script>

// This is the Child of Users

export default {
  name: 'radio',
  data() {
    return {
      userRating: null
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
    this.userRating = this.selectedUserRating
  },
  watch: {
    userRating: function(newRating, oldRating) {
        this.$parent.$emit('ratingUpdated', newRating)
    }
    // selectedUserRating: function(newRating, oldRating) {
    //   this.userRating = newRating
    // }
  }
}
</script>

<style>

</style>
