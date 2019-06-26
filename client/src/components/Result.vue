<template>
<div class="results">
  <div class="card">
    <div class="card-body">
      <div class="data">
        <div class="card-header d-flex justify-content-between">
          <p @click="handleClick">{{ result.displayData }} 
            </p>
            <span v-if="result.MID" >
          <i
            class="fa fa-volume-up fa-lg vol" 
            aria-hidden="true"
            v-on:click="play(result)" 
          ></i>
        </span>
        </div>
      </div>
      <div class="result-info d-flex justify-content-between">
        <span v-if="result.tags">          
        <i aria-hidden="true" class="fa fa-tags"></i>  {{ result.tags }}
        </span>
        <span v-if="result.MID" class="pull-right" @click="callSwap(presentchannelname)">
           {{ presentchannelname }}
        </span>
      </div>
      <div v-show="iAmSelected">
        <Polly
          v-bind:Polly="result"
          v-on:ratingUpdated="changeDisplayedRating"
          v-on:voiceUpdated="changeVoiceId"
          v-on:sendresult="sendresult"
          v-on:changessml="updatessml"
          v-on:playmessage="play"
          :error="error"
          v-on:annotationupdate="annotationchange($event)"
        ></Polly>
        
      </div>
    </div>
  </div>
</div>
</template>

<script>
import Polly from "./Polly.vue";
import $ from 'jquery'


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
      error: false,
      cleanedCh: ''
    };
  },
  components: {
    Polly
  },
  computed: {
    iAmSelected() {
      return this.isSelected === this.resultdata.transaction_hash;
    },
    presentchannelname() {
      var temp = this.resultdata.TagName
      var capstring = temp.charAt(0).toUpperCase() + temp.slice(1)      
      return capstring.replace("-", " ")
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
      
      // $.ajax({
      //   type: "POST",
      //   contentType: "application/json",
      //   url: tagurl,
      //   data: JSON.stringify(params),
      //   dataType: "json",
      //   success: function(response, status, xhr) {
      //     console.log(
      //       "Success!" + response + ", Status: " + status + ", xhr: " + xhr
      //     );
      //     //window.location = response.redirectURL;
      //     //window.location.reload();
      //     this.$parent.$emit('click-search')
      //     // if (response.redirect) {
      //     //   console.log("redirect happened")
      //     //   window.location = response.redirectURL;
      //     // }
      //   },
      //   error: function(e) {
      //     alert("Error!", e);
      //     console.log("ERROR: ", e);
      //   }
      // });

      this.$axios.post(tagurl, params).then(() => {
        
        this.$emit('refresh')
      })
      .catch((function (error){
        console.log(error)
      }))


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

     this.$emit("selected", this.resultdata.transaction_hash);
    },
    callSwap(chan) {
      this.$emit('swap', chan)
    }
  },
 mounted() {
   this.channelchange = this.result.TagName
   //console.log(this.result.SSML)
   var temp = "";
   this.result.SSML ? temp += this.result.SSML : temp += "<speak><p>" + this.result.displayData + "</p></speak>"
   this.result.SSML = temp
 }
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
.results {
margin-top: 1rem;
}
.card-header {
  margin:.7rem;
  margin-bottom:0px;
}

.card-header span {
  padding-left: .8rem;
}
.card-header p {
  max-width:100%;

   /* hide text if it more than N lines  */
  overflow: hidden;
  /* for set '...' in absolute position */
  position: relative; 
  /* use this value to count block height */
  line-height: 1.2em;
  /* max-height = line-height (1.2) * lines max number (3) */
  max-height: 3.6em; 
  /* fix problem when last visible word doesn't adjoin right side  */
  text-align: justify;
  
  /* */
  margin-right: -1em;
  padding-right: 1em;
}
.card-header p:before {
  /* points in the end */
  content: '...';
  /* absolute position */
  position: absolute;
  /* set position to right bottom corner of block */
  right: 0;
  bottom: 0;
}

.card-header p:after {
  /* points in the end */
  content: '';
  /* absolute position */
  position: absolute;
  /* set position to right bottom corner of text */
  right: 0;
  width: 1em;
  /* set width and height */
  height: 1em;
  margin-top: 0.2em;
  background: white;
}

.card-body {
  padding-bottom:0px;
}
.result-info {
  margin-top: 0;
}
.result-info > span {
 padding-top: .3rem; 
}
.card-header p, .vol {
  /* color:rgb(219, 0, 88) */
 color: #055905
}
</style>
