<template>
  <div id="results">
    <div v-for="result in Results" class="result">
      <div class="card">
        <div class="card-body">
          <div class="data">
            <div class="card-header">
              <!-- <a href="'polly.htm?id=' + result.id + '&db=' + result.db">{{ result.displayData }} </a> -->
              <p v-on:click="result.expanded = !result.expanded">{{ result.displayData }}</p>
            </div>
          </div>
          <div class="result-info">
            <span v-if="result.tags">
              <i class="fa fa-tags" aria-hidden="true"></i>
              {{ result.tags }}
            </span>
            <span v-if="result.MID" class="pull-right">
              <i class="fa fa-volume-up" aria-hidden="true" v-on:click="play(result)"> {{result.TagName }} </i> 
            </span>
          </div>
          <div v-show="result.expanded">
            {{
              $moment(result.block_timestamp).format('D/M/YY, hh:mm A') }}
                 <span v-if="result.count">&nbsp; {{ commaFormatNumber(result.count) }}
                    time{{
                       result.count
                            > 1 ? 's' : '' }} </span>
                  &nbsp;

            <!-- <div class="line-item">
              block: <a :href='"https://blockchain.info/block-height/" + result.block_height' target='_blank'>{{ result.block_height }} </a>
            </div>
            <div class="line-item">
              tx:
              <a  href='"https://blockchain.info/tx/" + result.transaction_hash' target='_blank'>{{ result.transaction_hash }}</a>
            </div>

            <div class="line-item">
              
              <a href='"recordview.html?id=" + result.id + "&db=" + result.db'>view recordset</a>
              
            </div> -->

            <Polly v-bind:Polly="result"></Polly>

            <div class="input-group">
              <div class="input-group-prepend">
                <span class="input-group-text">
                  <i class="fa fa-commenting-o"></i>
                </span>
              </div>
              <textarea
                v-model="result.annotation"
                @change="updateRecord('annotation', result)"
                class="form-control"
                aria-label="annotation"
              ></textarea>
            </div>

            <span v-if="typeof result.format !== 'undefined'">
              format:
              <input
                type="checkbox"
                v-model="result.format"
                @change="formatUTF8(result); updateRecord('format', result);"
              >
              &nbsp;
            </span>

            <!-- <div class="input-group mb-3">
                                            <div class="input-group-prepend">
                                                <span class="input-group-text" id="tags"><i class="fa fa-tags"
                                                        aria-hidden="true"></i></span>
                                            </div>
                                            <input type="text" v-model='result.tags'
                                                @change="updateRecord('tags', result)" class="form-control">
            </div>-->

          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>

import Polly from "./Polly.vue";

export default {
  name: "Results",
  components: {
    Polly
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
