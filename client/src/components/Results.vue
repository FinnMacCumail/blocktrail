<template>
  <div id="results">
    <result v-for="result in Results" :result="result" :key="result.block_hash"></result>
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
  methods: {
    play(result) {
      console.log(result);
      const url = `${window.location.protocol}//${window.location.host}/api/play`;

      const ssml = result.SSML;

      const body = {
        voicedId: result.VoiceId.replace(/[\u0300-\u036f]/g, ''),
        data: ssml,
      };

      const headers = new Headers();
      headers.append('Accept', 'application/json');
      headers.append('Content-Type', 'application/json');

      window.AudioContext = window.AudioContext || window.webkitAudioContext;
      const context = new AudioContext();

      function process(Data) {
        const source = context.createBufferSource();
        context.decodeAudioData(Data, (buffer) => {
          source.buffer = buffer;
          source.connect(context.destination);
          source.start(context.currentTime);
        });
      }

      const request = new XMLHttpRequest();
      request.open('POST', url, true);
      request.responseType = 'arraybuffer';

      request.onload = function onLoad() {
        const Data = request.response;
        process(Data);
      };

      request.setRequestHeader(
        'Content-Type', 'application/json;charset=UTF-8',
      );

      request.send(JSON.stringify(body));
    }
  }
};

</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
</style>
