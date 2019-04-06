<template>
  <div class="card">
    <div class="card-body">
      <div class="data">
        <div class="card-header d-flex justify-content-between">
          <!-- <a href="'polly.htm?id=' + result.id + '&db=' + result.db">{{ result.displayData }} </a> -->
          <!-- <p v-on:click="result.expanded = !result.expanded">{{ result.displayData }}</p> -->
          <p @click="handleClick">{{ result.displayData }} 
            </p>
            <span v-if="result.MID" >
          <i
            class="fa fa-volume-up fa-lg" 
            aria-hidden="true"
            v-on:click="play(result)" 
          ></i>
        </span>
        </div>
      </div>
      <div class="result-info">
        <span v-if="result.tags">          
        <i aria-hidden="true" class="fa fa-tags"></i>  {{ result.tags }}
        </span>
        <span v-if="result.MID" class="pull-right">
          {{result.TagName }}
        </span>
      </div>
      <!-- <div v-show="result.expanded"> -->
      <div v-show="iAmSelected">
        <!-- {{
        $moment(result.block_timestamp).format('D/M/YY, hh:mm A') }}
        <span
          v-if="result.count"
        >
          &nbsp; {{ commaFormatNumber(result.count) }}
          time{{
          result.count
          > 1 ? 's' : '' }}
        </span>

        &nbsp;-->

        <Polly
          v-bind:Polly="result"
          v-on:ratingUpdated="changeDisplayedRating"
          v-on:voiceUpdated="changeVoiceId"
          v-on:sendresult="sendresult"
          v-on:changessml="updatessml"
          v-on:playmessage="play"
          :error="error"
        ></Polly>

        <div class="input-group">
          <div class="input-group-prepend">
            <span class="input-group-text">
              <i class="fa fa-commenting-o"></i>
            </span>
          </div>
          <!-- <textarea
            v-model="result.annotation"
            @change="updateRecord('annotation', result)"
            class="form-control"
            aria-label="annotation"
          ></textarea>-->
          <textarea v-model="result.annotation" class="form-control" aria-label="annotation"></textarea>
        </div>

        <!-- <span v-if="typeof result.format !== 'undefined'">
          format:
          <input
            type="checkbox"
            v-model="result.format"
            @change="formatUTF8(result); updateRecord('format', result);"
          >
          &nbsp;
        </span>-->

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
</template>

<script>
import Polly from "./Polly.vue";

export default {
  name: "Result",
  props: {
    resultdata: Object,
    isSelected: String
  },
  data() {
    return {
      result: { ...this.resultdata },
      // channelchange used for comparison db updates for this.TagName 
      channelchange: '',
      // radio button 'TagName', channel selected validation check
      error: false
    };
  },
  components: {
    Polly
  },
  computed: {
    iAmSelected() {
      return this.isSelected === this.resultdata.transaction_hash;
    }
  },
  methods: {
    play(result) {
      
      console.log(result);
      const url = `${window.location.protocol}//${
        window.location.host
      }/api/play`;

      const ssml = result.SSML;

      const body = {
        voicedId: result.VoiceId.replace(/[\u0300-\u036f]/g, ""),
        data: ssml
      };

      const headers = new Headers();
      headers.append("Accept", "application/json");
      headers.append("Content-Type", "application/json");

      window.AudioContext = window.AudioContext || window.webkitAudioContext;
      const context = new AudioContext();

      function process(Data) {
        const source = context.createBufferSource();
        context.decodeAudioData(Data, buffer => {
          source.buffer = buffer;
          source.connect(context.destination);
          source.start(context.currentTime);
        });
      }

      const request = new XMLHttpRequest();
      request.open("POST", url, true);
      request.responseType = "arraybuffer";

      request.onload = function onLoad() {
        const Data = request.response;
        process(Data);
      };

      request.setRequestHeader(
        "Content-Type",
        "application/json;charset=UTF-8"
      );

      request.send(JSON.stringify(body));
    },
    sendresult() {

      if(this.result.TagName) {

      const tagurl = `${window.location.protocol}//${window.location.host}/api/savetags`

      let params = {        
        Tags: this.result.TagName,
        Db: this.result.db,
        Id: this.result.id,
        Ssml: this.result.SSML ? this.result.SSML : this.result.displayData,
        VoiceId: this.result.VoiceId,
        Mid : this.result.MID,
        Annotation: this.result.annotation,
        Channelchange: this.channelchange
      }
      
      $.ajax({
        type: "POST",
        contentType: "application/json",
        url: tagurl,
        data: JSON.stringify(params),
        dataType: "json",
        success: function(response, status, xhr) {
          console.log(
            "Success!" + response + ", Status: " + status + ", xhr: " + xhr
          );
          // if (response.redirect) {
          //   window.location = response.redirectURL;
          // }
        },
        error: function(e) {
          alert("Error!");
          console.log("ERROR: ", e);
        }
      });

      this.$emit("selected", null);
      } else {
        console.log("error detected")
        this.error = true
        console.log(this.error)
      }
    },
    changeDisplayedRating(val) {
      this.result.TagName = val;
    },
    changeVoiceId(val) {
      this.result.VoiceId = val;
    },
    updatessml(val) {
      this.result.SSML = val;
    },
    handleClick() {
      if(this.result.VoiceId == null) {
        this.result.VoiceId= "Emma"
      }

      this.$emit("selected", this.resultdata.transaction_hash);
      //console.log(this.resultdata)
    }
  },
 mounted() {
   this.channelchange = this.result.TagName
   //console.log(this.result.SSML)
   var temp = "";
   this.result.SSML ? temp += this.result.SSML : temp += "<speak><p>" + this.result.displayData + "</p><speak>"
   this.result.SSML = temp
 }
  // watch: {
  //   isSelected: function(newVal, oldVal) {
  //     console.log('The old value of isSelected was: '
  //                      + oldVal +
  //                      '\nThe new value of isSelected is: '
  //                      + newVal);
  //   }
  // }
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
</style>
