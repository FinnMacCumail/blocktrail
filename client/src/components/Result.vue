<template>
<div class="results">
  <div class="card">
    <div class="card-body">
      <div class="data">
        <div class="card-header d-flex justify-content-between">
          <p @click="handleClick">{{ result.displayData }} 
            </p>
            <span v-if="result.MID" >
            <font-awesome-icon icon="volume-up" v-on:click="play(result)" class="fa-lg vol" />
          <!-- <i
            class="fa fa-volume-up fa-lg vol" 
            aria-hidden="true"
            v-on:click="play(result)" 
          ></i> -->
        </span>
        </div>
      </div>
      <div class="result-info d-flex">
        <span v-if="result.tags" class="mr-auto">          
        <font-awesome-icon icon="tags" aria-hidden="true" />  {{ removeTagcommas }} <a tabindex="0" role="button" data-toggle="popover" data-trigger="focus" title="DDBC Tags" data-content="Messages that have been 'tagged' by Blockchain researchers ">
        <font-awesome-icon icon="info-circle" aria-hidden="true" />
        </a>       
        </span>
        <span v-if="result.TagName" class="ml-auto ddbclink">
           <span @click="callSwap(presentchannelname)" class="sh"> {{ presentchannelname }}</span> 
           <span class="mr"><a tabindex="0" role="button" data-toggle="popover" data-trigger="focus" title="DDBC Channels" data-content="Messages can be saved to one of several DDBC channels">
           <font-awesome-icon icon="info-circle" aria-hidden="true" />
           </a></span>
        </span>
      </div>      
      <div v-show="iAmSelected">
        <div class="result-info">
          <div  class="mr-auto ddbclink2">
            <font-awesome-icon icon="database" aria-hidden="true" /> <span @click="transactionpanel" class="sh"> view transaction data</span>
            <span class="mr"><a tabindex="0" role="button" data-toggle="popover" data-trigger="focus" title="Transaction Data" data-content="Blockchain info pertaining to message transaction">
            <font-awesome-icon icon="info-circle" aria-hidden="true" />
            </a></span>
            <div v-if="transactionShow">           
              <div class="alert alert-dark">
                <p>Block Hash: {{ this.result.block_hash}} </p>
                <p>Block Height: {{ this.result.block_height }} </p>
                <p>Block Timestamp: {{ this.result.block_timestamp }} </p>
                <p>Transaction Hash: <a :href="blockchaininfo"> {{ this.result.transaction_hash}} </a></p>
                <p>Data Hash:  {{ this.result.data_hash}} </p>
              </div>
            </div>
          </div>
      </div>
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
      transactionShow: false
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
      if(this.result.TagName) {
        var temp = this.result.TagName.replace("-", " ")
        return temp.replace(/\w\S*/g, function(txt){return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()})
      }
      else {
        return ""
      }
    },
    removeTagcommas() {
      return this.result.tags.replace(/^,|,$/g,'')
    },
    viewTransaction() {
      return this.transactionShow
    },
    blockchaininfo() {
      return "https://blockchain.info/tx/" + this.result.transaction_hash
    }
  },
  methods: {
    play(result) {
      this.$store.dispatch('messages/PLAY', result)
    },
    sendresult() {

      if(this.result.TagName) {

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
        
       this.$store.dispatch('messages/SAVE', params)

        this.$emit("selected", null);
      } else {
        this.error = true
      }
    },
    changeDisplayedRating(val) {
      this.result.TagName = val
      this.error = false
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
        this.result.VoiceId= "Amy"
      }

     this.$emit("selected", this.resultdata.transaction_hash);
    },
    callSwap(chan) {
      this.$store.commit('messages/clearsearch',chan)
      this.$store.dispatch('messages/callurl')
    },
    transactionpanel() {
      if(this.transactionShow) {
        this.transactionShow = false
      }
      else {
        this.transactionShow = true
      }
    }
  },
  created() {
  if(this.result.TagName) {
    this.channelchange = this.result.TagName
    var temp = "";
    this.result.SSML ? temp += this.result.SSML : temp += "<speak><p>" + this.result.displayData + "</p></speak>"
    this.result.SSML = temp
  }
 },
 mounted: function() {
  $(function () {
    $('[data-toggle="popover"]').popover()
    })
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

.sh:hover {
cursor:pointer;
}

</style>
