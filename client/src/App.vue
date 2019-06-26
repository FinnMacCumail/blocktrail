<template>

    <!-- <div class="row">
      <div class="col">
        <div class="card card-custom-wide">
          <div
            class="card-custom-wide-img"
            style="background-image: url(http://res.cloudinary.com/d3/image/upload/c_scale,q_auto:good,w_1110/trianglify-v1-cs85g_cc5d2i.jpg);"></div>
          <div class="card-custom-avatar">
            <img
              class="img-fluid"
              src="http://res.cloudinary.com/d3/image/upload/c_pad,g_center,h_200,q_auto:eco,w_200/bootstrap-logo_u3c8dx.jpg"
              alt="Avatar" >
          </div>        
          <button @click="swapComponent()">{{ componentDisplay }}</button>        
        <keep-alive>
            <div :is="currentComponent"></div>
        </keep-alive>
        </div>
      </div>        
    </div> -->
    <div>
  <keep-alive>
            <div :is="currentComponent" @swap="swapComponent" ></div>
        </keep-alive>
</div>
</template>

<script>

import chainsearch from './components/search/chainsearch.vue';
import chanlist from './components/channels/channellist.vue';

export default {
    components: {
        'chainsearch': chainsearch,
        'chanlist': chanlist
    },
    data () {
        return {
            currentComponent: 'chainsearch',
            componentDisplay: 'Chain Search',
            chanval: 'Love'
        }
    },
    methods: {
        swapComponent(chan) {
          alert(chan)
          if(this.currentComponent == 'chainsearch') {
            this.currentComponent = 'chanlist'
            this.componentDisplay = "Channel List"
          }
          else {
            this.currentComponent = 'chainsearch'
            this.componentDisplay = "Channel Search"
          }
        }
    }
}
</script>

<style>

</style>
