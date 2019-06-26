<template>

<div class="results">
  <div class="card">
    <div class="card-body">
      <div class="data">
        <div class="card-header d-flex justify-content-between">
          <p @click="handleClick">{{ result.displaydata }} 
            </p>
            <span>
          <i
            class="fa fa-volume-up fa-lg" 
            aria-hidden="true"
            v-on:click="play(result)" 
          ></i>
        </span>
        </div>
      </div>
      
      <div v-show="iAmSelected">
        <chanPolly
          v-bind:chanPolly="result"
          v-on:ratingUpdated="changeDisplayedRating"
          v-on:voiceUpdated="changeVoiceId"
          v-on:sendresult="sendresult"
          v-on:changessml="updatessml"
          v-on:playmessage="play"
          :error="error"
          v-on:annotationupdate="annotationchange($event)"
        ></chanPolly>
        
      </div>
    </div>
  </div>
</div>

</template>

<script>
//import chanPolly from "./chanPolly.vue";
//import $ from 'jquery'
import chanPolly from "./chanPolly.vue";

export default {
  name: "chanresult",
  props: {
    resultdata: Object,
    isSelected: String
  },
  components: {
    chanPolly
  },
  data() {
    return {
      result: { ...this.resultdata },
      // channelchange used for comparison db updates for this.TagName 
      channelchange: '',
      // radio button 'TagName', channel selected validation check
      error: false,
      cleanedCh: ''
    };
  },
  computed: {
    iAmSelected() {
      return this.isSelected === this.resultdata.mid;
    }
  },
  methods: {
    play(result) {
 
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
        // success: function(response, status, xhr) {
        //   // console.log(
        //   //   "Success!" + response + ", Status: " + status + ", xhr: " + xhr
        //   // );
        //   // if (response.redirect) {
        //   //   window.location = response.redirectURL;
        //   // }
        // },
        error: function(e) {
          alert("Error!", e);
          //console.log("ERROR: ", e);
        }
      });

      this.$emit("selected", null);
      } else {
        //console.log("error detected")
        this.error = true
        //console.log(this.error)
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
    annotationchange(val) {
      this.result.annotation = val;
    },
    handleClick() {
      if(this.result.VoiceId == null) {
        this.result.VoiceId= "Emma"
      }

     this.$emit("selected", this.resultdata.mid);
    }
  },
  mounted() {
      this.channelchange = this.result.TagName
   //console.log(this.result.SSML)
//    var temp = "";
//    this.result.SSML ? temp += this.result.SSML : temp += "<speak><p>" + this.result.displayData + "</p><speak>"
//    this.result.SSML = temp
  }
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>


</style>
