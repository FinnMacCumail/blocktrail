<template>
  <div class="contact-info">
    <router-link to="/admin"><font-awesome-icon icon="window-close" aria-hidden="true" class="faicon" /></router-link>
    <h3>{{ result.SSML }}</h3>

    <h4>Voice ID</h4>
    <span>{{ result.VoiceId }}</span>
    
    <h4>Sort Order</h4>
    <span>{{ result.SORTID }}</span>

<div class="row">
      <div class="col">
      <select
          class="form-control"
          @change="handleChange"
          v-model="LanguageName">
          <option
            v-for="(selectValue, index) in selectValues"
            :value="selectValue"
            :key="index">{{ DisplayValues[index] }}</option>
        </select>
      </div>
      
</div>      


<!-- <div class="row">
      <div class="col">
        <select
          class="form-control"
          @change="handleChange"
          v-model="LanguageName"
        >
          <option
            v-for="(selectValue, index) in selectValues"
            :value="selectValue"
            :key="index"
            >{{ DisplayValues[index] }}</option
          >
        </select>
      </div>
      <div class="col">
        <select
          class="custom-select"
          v-model="VoiceSelect"
          id="second-choice"
          @change="changeVoice()"
        >
          <option
            v-for="secondarySelectValue in getawsvoices()"
            :value="secondarySelectValue"
            :key="secondarySelectValue"
            :selected="VoiceSelect"
            >{{ secondarySelectValue }}
          </option>
        </select>
      </div>
    </div>

    <div class="start-page">
      <div
        contenteditable="true"
        class="editor butmob"
        :ref="'vueeditor' + Polly.id + '-' + Polly.db"
        v-html="content()"
      ></div>
      <div class="output-wrapper" v-if="this.showSSML">
        <div class="output">{{ result.SSML }}</div>
      </div>

      <div class="row butmob">
        <div class="col-sm d-flex justify-content-between">
          <button class="buttons green" @click="sendSsml" id="myButton">
            PLAY
          </button>
        </div>
      </div>

      <div class="input-group butmob">
        <div class="input-group-prepend">
          <span class="input-group-text">
            <i class="fa fa-commenting-o"></i>
          </span>
        </div>
        <textarea
          v-model="annotationValue"
          rows="3"
          class="form-control"
          aria-label="annotation"
          @change="annotationchange"
        ></textarea>
      </div>
      <div>
        <div class="d-flex flex-column d-flex justify-content-start">
          <h4 class="d-flex align-items-start">
            channels
            <a
              tabindex="0"
              role="button"
              data-toggle="popover"
              data-trigger="focus"
              title="DDBC Channels"
              data-content="Select a Channel from the list below to associate the saved message with a DDBC Channel"
              > <font-awesome-icon icon="info-circle" aria-hidden="true" class="mr" /></a>
          </h4>
          <selectchannel
            :selectedUserRating="Polly.TagName"
            :error="error"
          ></selectchannel>
        </div>
        <div class="d-flex flex-column justify-content-end">
          <button class="buttons green bottomdiv" id="saveButton" @click="save">
            SAVE
          </button>
        </div>
      </div>
    </div>
-->
  </div>


</template>

<script>
//import db from "@/db.js";
export default {
  props: ["Mid"],
  data() {
    return {
    result: "",
    selectValues: [
        "Chinese Mandarin",
        "Danish",
        "Dutch",
        "Australian English",
        "British English",
        "Indian English",
        "US English",
        "Welsh English",
        "French",
        "Canadian French",
        "German",
        "Indian English",
        "Icelandic",
        "Italian",
        "Japanese",
        "Korean",
        "Norwegian",
        "Polish",
        "Portuguese",
        "Brazilian Portuguese",
        "Romanian",
        "Russian",
        "Castilian Spanish",
        "Mexican Spanish",
        "US Spanish",
        "Swedish",
        "Welsh",
      ],
      DisplayValues: [
        "Chinese Mandarin",
        "Danish",
        "Dutch",
        "English, Australian",
        "English, British",
        "English, Indian",
        "English, US",
        "English, Welsh",
        "French",
        "French, Canadian",
        "German",
        "Hindi",
        "Icelandic",
        "Italian",
        "Japanese",
        "Korean",
        "Norwegian",
        "Polish",
        "Portuguese",
        "Portuguese, Brazilian",
        "Romanian",
        "Russian",
        "Spanish, Castilian",
        "Spanish, Mexican",
        "Spanish, US",
        "Swedish",
        "Welsh",
      ],

      secondarySelectValues: [],
      LanguageName: "",
      annotationValue: "",
      //VoiceSelect: this.$store.state.admin.results.find(x => x.MID == this.Mid).VoiceId,
      VoiceSelect: this.$store.state.admin.results.find(x => x.MID == this.Mid).VoiceId,
      delayvalue: 0,
      showSSML: false,
      htmlSSML: "",
    }
  },
  created() {
    this.result = this.$store.state.admin.results.find(x => x.MID == this.Mid)
  },
  methods: {
    getawsvoices() {
      if (this.Polly.VoiceId) {
        let search = this.$store.getters["messages/getaws"].find(
          (item) => item.Name === this.Polly.VoiceId
        );
        if (search) {
          this.LanguageName = search.LanguageName;
        }
      } else {
        this.LanguageName = "British English";
        this.VoiceSelect = "Amy";
      }

      // new way using Es6 arrow functions!
      var finished = this.$store.getters["messages/getaws"]
        .filter((item) => {
          return item.LanguageName === this.LanguageName;
        })
        .map((awsvoice) => awsvoice.Name);

      return finished;
    },
    handleChange: function() {
      var key = event.target.value;
      this.secondarySelectValues = [];

      this.secondarySelectValues = this.$store.getters["messages/getaws"]
        .filter((item) => {
          return item.LanguageName === key;
        })
        .map((awsvoice) => awsvoice.Name);

      this.VoiceSelect = this.secondarySelectValues[0];
      this.$emit("voiceUpdated", this.VoiceSelect);
    },
    changeVoice() {
      this.$emit("voiceUpdated", this.VoiceSelect);
    }
  }
}
</script>

<style  scoped>
.faicon {
    font-size: 3em; color: #5cb85c;
}
</style>