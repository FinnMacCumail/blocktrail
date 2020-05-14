<template>
  <div class="results">
    <div class="card">
      <div class="card-body">
        <div class="data">
          <div class="card-header d-flex justify-content-between">
            <p @click="handleClick" :class="[getclass ? 'resetsize' : '']">
              {{ result.displayData }}
            </p>
            <span v-if="result.MID">
              <font-awesome-icon
                icon="volume-up"
                v-on:click="play(result)"
                class="fa-lg vol"
              />
            </span>
          </div>
        </div>
        <div class="result-info d-flex">
          <span v-if="result.tags" class="mr-auto">
            <font-awesome-icon icon="tags" aria-hidden="true" />
            {{ removeTagcommas }}
            <a
              tabindex="0"
              role="button"
              data-toggle="popover"
              data-trigger="focus"
              title="DDBC Tags"
              data-content="Messages that have been 'tagged' by Blockchain researchers "
            >
              <font-awesome-icon icon="info-circle" aria-hidden="true" />
            </a>
          </span>
          <span v-if="result.ChanId" class="ml-auto ddbclink">
            <span @click="callSwap" class="sh"> {{ presentchannelname }}</span>
            <span class="mr"
              ><a
                tabindex="0"
                role="button"
                data-toggle="popover"
                data-trigger="focus"
                title="DDBC Channels"
                data-content="Messages can be saved to one of several DDBC channels"
              >
                <font-awesome-icon icon="info-circle" aria-hidden="true" /> </a
            ></span>
          </span>
        </div>
        <div v-show="iAmSelected">
          <div class="result-info">
            <div class="mr-auto ddbclink2">
              <font-awesome-icon icon="database" aria-hidden="true" />
              <span @click="transactionpanel" class="sh">
                view transaction data</span
              >
              <span class="mr"
                ><a
                  tabindex="0"
                  role="button"
                  data-toggle="popover"
                  data-trigger="focus"
                  title="Transaction Data"
                  data-content="Blockchain info pertaining to message transaction"
                >
                  <font-awesome-icon
                    icon="info-circle"
                    aria-hidden="true"
                  /> </a
              ></span>
              <div v-if="transactionShow">
                <div class="alert alert-dark">
                  <p>Block Hash: {{ this.result.block_hash }}</p>
                  <p>Block Height: {{ this.result.block_height }}</p>
                  <p>Block Timestamp: {{ this.result.block_timestamp }}</p>
                  <p>
                    Transaction Hash:
                    <a :href="blockchaininfo">
                      {{ this.result.transaction_hash }}
                    </a>
                  </p>
                  <p>Data Hash: {{ this.result.data_hash }}</p>
                </div>
              </div>
            </div>
          </div>
          <Polly
            v-bind:Polly="result"
            v-on:ratingUpdated="changeDisplayedRating"
            v-on:voiceUpdated="changeVoiceId"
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
import $ from "jquery";

export default {
  name: "Result",
  props: {
    resultdata: Object,
    isSelected: String,
  },
  data() {
    return {
      result: { ...this.resultdata },
      error: false,
      transactionShow: false,
      // bool to check for expanded elipse
      expanded: false,
    };
  },
  components: {
    Polly,
  },
  computed: {
    iAmSelected() {
      return this.isSelected === this.resultdata.transaction_hash;
    },
    presentchannelname() {
      return this.result.ChanId
        ? this.$store.state.messages.channels.find(
            (a) => a.TagGroupID === this.result.ChanId
          ).TagName
        : "";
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
    // computes if message is expanded for elipse check...
    getclass() {
      return this.expanded;
    },
  },
  methods: {
    play(result) {
      this.$store.dispatch("messages/PLAY", result);
    },
    // handles ratingUpdated event emit on channel change and assigns new ChanId to result
    changeDisplayedRating(val) {
      this.result.ChanId = val;
      this.error = false;
    },
    // handles voiceUpdated event and assigns aws voice to result
    changeVoiceId(val) {
      this.result.VoiceId = val;
    },
    annotationchange(val) {
      this.result.annotation = val;
    },
    handleClick() {
      if (this.result.VoiceId == null) {
        this.result.VoiceId = "Amy";
      }
      // reassigns expanded bool for message elipse check...
      this.expanded = !this.expanded;
      // emit transaction hash to be selected in results
      this.$emit("selected", this.resultdata.transaction_hash);
    },
    callSwap() {
      this.$store.commit("messages/clearsearch", this.result.ChanId);
      this.$store.dispatch("messages/chanSearch");
    },
    transactionpanel() {
      if (this.transactionShow) {
        this.transactionShow = false;
      } else {
        this.transactionShow = true;
      }
    },
  },
  mounted: function() {
    $(function() {
      $('[data-toggle="popover"]').popover();
    });
  },
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
.results {
  margin-top: 1rem;
}
.card-header {
  margin: 0.7rem;
  margin-bottom: 0px;
}

.card-header span {
  padding-left: 0.8rem;
}
.card-header p {
  max-width: 100%;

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
  content: "...";
  /* absolute position */
  position: absolute;
  /* set position to right bottom corner of block */
  right: 0;
  bottom: 0;
}

.card-header p:after {
  /* points in the end */
  content: "";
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
  padding-bottom: 0px;
}
.result-info {
  margin-top: 0;
}
.result-info > span {
  padding-top: 0.3rem;
}

.card-header p,
.vol {
  /* color:rgb(219, 0, 88) */
  color: #055905;
}

.sh:hover {
  cursor: pointer;
}
.resetsize {
  overflow: unset !important;
  line-height: unset !important;
  max-height: unset !important;
}
</style>
