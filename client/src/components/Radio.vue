<template>
<section class="content">
      <form class="form-inline">
        <div class="form-check form-check-inline">
          <input class="form-check-input" type="radio" id="onestar" value="love" v-model="userRating">
          <label class="form-check-label" for="onestar">Love</label>
        </div>
        <div class="form-check form-check-inline">
          <input class="form-check-input" type="radio" id="twostars" value="adverts" v-model="userRating">
          <label class="form-check-label" for="twostars">Adverts</label>
        </div>
        <div class="form-check form-check-inline">
          <input class="form-check-input" type="radio" id="threestars" value="tales" v-model="userRating">
          <label class="form-check-label" for="threestars">Tales</label>
        </div>
        <div class="form-check form-check-inline">
          <input class="form-check-input" type="radio" id="fourstars" value="hello-world" v-model="userRating">
          <label class="form-check-label" for="fourstars">Hello World</label>
        </div>
        <div class="form-check form-check-inline">
          <input class="form-check-input" type="radio" id="fivestars" value="memorials" v-model="userRating">
          <label class="form-check-label" for="fivestars">Memorials</label>
        </div>
        <div class="form-check form-check-inline">
          <input class="form-check-input" type="radio" id="fivestars" value="poetry" v-model="userRating">
          <label class="form-check-label" for="fivestars">Poetry</label>
        </div>
        <div class="form-check form-check-inline">
          <input class="form-check-input" type="radio" id="fivestars" value="shout-out" v-model="userRating">
          <label class="form-check-label" for="fivestars">Shout Out</label>
        </div>
        <div class="form-check form-check-inline">
          <input class="form-check-input" type="radio" id="fivestars" value="faith" v-model="userRating">
          <label class="form-check-label" for="fivestars">Faith</label>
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
