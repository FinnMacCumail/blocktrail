<template>
  <div class="contact-info">
  <div class="alert">
    <router-link to="/admin" class="clearfix"
      ><font-awesome-icon icon="window-close" aria-hidden="true" class="faicon float-right"
    /></router-link>
    
    
      <Polly
        v-bind:Polly="result"
        v-on:ratingUpdated="changeDisplayedRating"
        v-on:voiceUpdated="changeVoiceId"
        v-on:sendresult="sendresult"
        v-on:changessml="updatessml"
        v-on:playmessage="play"
        :error="error"
        v-on:annotationupdate="annotationchange($event)" class="rl"
      ></Polly>
    </div>
  </div>
</template>

<script>
//import db from "@/db.js";
import Polly from "@/components/Polly.vue";

export default {
  props: ["Mid"],
  data() {
    return {
      result: "",
      error: false,
    };
  },
  created() {
    this.result = this.$store.state.admin.results.find(
      (x) => x.MID == this.Mid
    );
  },
  components: {
    Polly,
  },
  computed: {
    presentchannelname() {
      if (this.result.TagName) {
        var temp = this.result.TagName.replace("-", " ");
        return temp.replace(/\w\S*/g, function(txt) {
          return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
        });
      } else {
        return "";
      }
    },
    removeTagcommas() {
      return this.result.tags.replace(/^,|,$/g, "");
    },
    viewTransaction() {
      return this.transactionShow;
    },
    blockchaininfo() {
      return "https://blockchain.info/tx/" + this.result.transaction_hash;
    },
  },
  methods: {
    play(result) {
      this.$store.dispatch("messages/PLAY", result);
    },
    sendresult() {
      if (this.result.TagName) {
        let params = {
          Tags: this.result.TagName,
          Db: this.result.db,
          Id: this.result.id,
          Ssml: this.result.SSML ? this.result.SSML : this.result.displayData,
          VoiceId: this.result.VoiceId,
          Mid: this.result.MID,
          Annotation: this.result.annotation,
          Channelchange: this.channelchange,
        };

        this.$store.dispatch("messages/SAVE", params);

        this.$emit("selected", null);
      } else {
        this.error = true;
      }
    },
    changeDisplayedRating(val) {
      this.result.TagName = val;
      this.error = false;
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
      if (this.result.VoiceId == null) {
        this.result.VoiceId = "Amy";
      }

      this.$emit("selected", this.resultdata.transaction_hash);
    },
    callSwap(chan) {
      this.$store.commit("messages/clearsearch", chan);
      this.$store.dispatch("messages/callurl");
    },
    transactionpanel() {
      if (this.transactionShow) {
        this.transactionShow = false;
      } else {
        this.transactionShow = true;
      }
    },
  },
};
</script>

<style scoped>
.faicon {
  font-size: 3em;
  color: #343a40;
}
.rl {
  margin-top:.5rem;
}
</style>
