<template>
  <div>
    <transition name="modal-content">
      <div v-if="isOpen">
        <div class="overlay" @click.self="isOpen = false">
          <div class="contact-info">
            <div class="alert">
              <font-awesome-icon
                  icon="window-close"
                  aria-hidden="true"
                  class="faicon float-right"  @click.self="isOpen = false"
              />

              <p>{{ result.utf8_data }}</p>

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
    </transition>
    <font-awesome-icon
        icon="edit"
        aria-hidden="true"
        @click="isOpen = !isOpen"
    />
  </div>
</template>

<script>
import Polly from "@/components/Polly.vue";
export default {
  name: "EditInstChanMessages",
  props: ["Mid"],
  data() {
    return {
      result: "",
      error: false,
      isOpen: false,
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
      this.result.ChanId = val;
      // emit event from select channel change emit 'ratingUpdated' to BoardAdmin parent
      this.$emit("changechannel", val);
      this.error = false;
    },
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

      this.$emit("selected", this.resultdata.transaction_hash);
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
  margin-top: 0.5rem;
}

.modal-content {
  /* width: 500px;
  margin: 0px auto;
  padding: 20px;
  background-color: #fff;
  border-radius: 2px;
  box-shadow: 0 2px 8px 3px;
  transition: all 0.2s ease-in;
  font-family: Helvetica, Arial, sans-serif;
*/
  width: 100%;
height: 100%;
position: fixed;
top: 0;
left: 0;
background: rgba(0,0,0,.5);
    transform: translate(-50%, -50%);
    background: white;
}
.fadeIn-enter {
  opacity: 0;
}

.fadeIn-leave-active {
  opacity: 0;
  transition: all 0.2s step-end;
}

.fadeIn-enter .modal-content,
.fadeIn-leave-active.modal-content {
  transform: scale(1.1);
}

.overlay {
  position: fixed;
  top: 0;
  left: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background: #00000094;
  z-index: 999;
  transition: opacity 0.2s ease;
}
.contact-info {
  width: 50%;
background-color: #fff;
}
</style>

