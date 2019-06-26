<template>
  <div>
    <div class="row">
      <div class="col">
        <!-- <select id="first-choice" class="custom-select" @change="onFirstChange($event)"> -->
        <select class="form-control" @change="handleChange" v-model="selectValue">
          <option
            v-for="(selectValue, index) in selectValues"
            :value="selectValue"
            :key="index"
          >{{ DisplayValues[index] }}</option>          
        </select>
      </div>
      <div class="col">
        <select class="custom-select" v-model="VoiceSelect" id="second-choice" @change="changeVoice()">
          <option
            v-for="secondarySelectValue in secondarySelectValues"
            :value="secondarySelectValue"
            :key="secondarySelectValue" :selected="VoiceSelect"
          >{{ secondarySelectValue }}  </option>
        </select>
      </div>
    </div>

    <div class="start-page">  
          <div class="row butmob">
            <div class="col-sm d-flex justify-content-between">
              <button
                class="buttons lightblue action-button"
                @click="toggleVolume"
                title="Emphasis the selected text"
              >
                <i class="fa fa-volume-up" aria-hidden="true"></i>
                <span class="mobile-text">Volume</span>
              </button>
              <button
                class="buttons lightblue action-button"
                @click="emphasis"
                title="Emphasis the selected text"
              >
                <i class="fa fa-bold" aria-hidden="true"></i>
                <span class="mobile-text">Emphasis</span>
              </button>

              <button
                class="buttons lightblue action-button"
                @click="toggleDelay"
                title="Insert a delay"
              >
                <i class="fa fa-clock-o" aria-hidden="true"></i>
                <span class="mobile-text">
                  Insert
                  delay
                </span>
              </button>
              <button
                class="buttons lightblue action-button"
                @click="pitchUp"
                title="Pitch the sound up"
              >
                <i class="fa fa-plus-circle" aria-hidden="true"></i>
                <span class="mobile-text">Pitch</span>
              </button>
              <button
                class="buttons lightblue action-button"
                @click="pitchDown"
                title="Pitch the sound down"
              >
                <i class="fa fa-minus-circle" aria-hidden="true"></i>
                <span class="mobile-text">Pitch</span>
              </button>
              <button
                class="buttons lightblue action-button"
                @click="toggleSpeedMenu"
                title="Choose speed"
              >
                <i class="fa fa-bolt" aria-hidden="true"></i>
                <span class="mobile-text">Speed</span>
              </button>
            </div>
          </div>
          <div class="row butmob">
            <div class="col-sm d-flex justify-content-between">
              <button class="buttons orange action-button" @click="soft" title="amazon soft">
                <i class="fa fa-level-down" aria-hidden="true"></i>
                <span class="mobile-text">Soft</span>
              </button>
              <button
                class="buttons orange action-button"
                @click="toggleBreathMenu"
                title="amazon breathed"
              >
                <i class="fa fa-heartbeat" aria-hidden="true"></i>
                <span class="mobile-text">
                  Insert
                  Breath
                </span>
              </button>
              <button class="buttons orange action-button" @click="whisper" title="amazon whisper">
                <i class="fa fa-comment" aria-hidden="true"></i>
                <span class="mobile-text">Whisper</span>
              </button>
              <button
                class="buttons orange action-button"
                @click="drc"
                title="amazon  Dynamic Range Compression"
              >
                <i class="fa fa-cogs" aria-hidden="true"></i>
                <span class="mobile-text">drc</span>
              </button>
              <button
                class="buttons orange action-button"
                @click="toggleTimbre"
                title="amazon tabre range"
              >
                <i class="fa fa-comment" aria-hidden="true"></i>
                <span class="mobile-text">Timbre</span>
              </button>
            </div>
          </div>
          <div class="row">
            <div class="col-sm">
              <div class="choose-speed toggle-visible">
                <div class="speed-button-container">
                  <button
                    class="buttons lightblue action-button"
                    @click="speed('fast')"
                    title="Speed fast"
                  >
                    <span>Fast</span>
                  </button>
                  <button
                    class="buttons lightblue action-button"
                    @click="speed('medium')"
                    title="Speed medium"
                  >
                    <span>Medium</span>
                  </button>
                  <button
                    class="buttons lightblue action-button"
                    @click="speed('slow')"
                    title="Speed slow"
                  >
                    <span>Slow</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div class="row">
            <div class="col-sm">
              <div class="choose-breathSpeed toggle-visible">
                <div class="breathSpeed-button-container">
                  <button
                    class="buttons orange action-button"
                    @click="insertBreath('fast')"
                    title="Speed fast"
                  >
                    <span>Fast</span>
                  </button>
                  <button
                    class="buttons orange action-button"
                    @click="insertBreath('medium')"
                    title="Speed medium"
                  >
                    <span>Medium</span>
                  </button>
                  <button
                    class="buttons orange action-button"
                    @click="insertBreath('slow')"
                    title="Speed slow"
                  >
                    <span>Slow</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div class="row">
            <div class="col-sm">
              <div class="choose-timbre toggle-visible">
                <vue-slider
                    ref="slider"
                    v-model="timbrevalue"
                    v-bind="timbreoptions"
                  ></vue-slider>
                  <h1>{{ timbrevalue }}</h1>
                <button
                  class="buttons orange action-button"
                  @click="timbre"
                  title="Timbre Speed"
                  id="timbreBut"
                >timbre</button>
              </div>
            </div>
          </div>
          <div class="row">
            <div class="col-sm">
              <div class="choose-delay toggle-visible">
                <vue-slider
                    ref="slider"
                    v-model="delayvalue"
                    v-bind="delayoptions"
                  ></vue-slider>
                  <h1>{{ delayvalue }}</h1>
                <button
                  class="buttons orange action-button"
                  @click="insertDelay"
                  title="Delay Speed"
                  id="delayBut"
                >Delay</button>
              </div>
            </div>
          </div>
          <div class="row">
            <div class="col-sm">
              <div class="choose-volume toggle-visible">
                <div class="volume-button-container">
                  <button
                    class="buttons lightblue action-button"
                    @click="volmue('silent')"
                    title="Speed fast"
                  >
                    <span>silent</span>
                  </button>
                  <button
                    class="buttons lightblue action-button"
                    @click="volmue('x-soft')"
                    title="Speed medium"
                  >
                    <span>x-soft</span>
                  </button>
                  <button
                    class="buttons lightblue action-button"
                    @click="volmue('soft')"
                    title="Speed slow"
                  >
                    <span>soft</span>
                  </button>
                  <button
                    class="buttons lightblue action-button"
                    @click="volmue('medium')"
                    title="Speed slow"
                  >
                    <span>medium</span>
                  </button>
                  <button
                    class="buttons lightblue action-button"
                    @click="volmue('loud')"
                    title="Speed slow"
                  >
                    <span>loud</span>
                  </button>
                  <button
                    class="buttons lightblue action-button"
                    @click="volmue('x-loud')"
                    title="Speed slow"
                  >
                    <span>x-loud</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        
        <!-- <div contenteditable="true" class="editor" :ref="'vueeditor' + chanPolly.id + '-' + chanPolly.db" v-html="content()" @blur="highlightContent"> -->
        <div contenteditable="true" class="editor butmob" :ref="'vueeditor' + chanPolly.id + '-' + chanPolly.db" v-html="content()">
        </div>
        <div class="output-wrapper" v-if="this.showSSML">
          <div class="output">{{ this.chanPolly.SSML }} </div>
        </div>

        <div class="row butmob">   
          <div class="col-sm d-flex justify-content-between">       
            <button class="buttons green action-button" @click="ssmlReveal">
              SSML
              <i class="fa fa-code" aria-hidden="true"></i>
            </button>
              <button class="buttons red" @click="sendSsml" id="myButton">PLAY</button>
          </div>
        </div>

        <div class="input-group butmob">
          <div class="input-group-prepend">
            <span class="input-group-text">
              <i class="fa fa-commenting-o"></i>
            </span>
          </div>
          <textarea v-model="annotationValue" rows="3" class="form-control" aria-label="annotation" @change="annotationchange"></textarea>
        </div>

        <!-- <div class="row tagbox">          
            <div class="d-flex flex-column d-flex justify-content-start">
              <h4 class="d-flex align-items-start">channels</h4>
              <selectchannel :selectedUserRating="chanPolly.TagName" :error="error"></selectchannel>
            </div>
            <div class="d-flex flex-column justify-content-end">
              <button class="buttons red bottomdiv" id="saveButton" @click="save">SAVE</button>
            </div>         
        </div> -->
        <div>          
            <div class="d-flex flex-column d-flex justify-content-start">
              <h4 class="d-flex align-items-start">channels</h4>
              <selectchannel :selectedUserRating="chanPolly.TagName" :error="error"></selectchannel>
            </div>
            <div class="d-flex flex-column justify-content-end">
              <button class="buttons red bottomdiv" id="saveButton" @click="save">SAVE</button>
            </div>         
        </div>
      </div>
    </div>
</template>

<script>
import SelectChannel from './selectChannel'
import VueSlider from 'vue-slider-component'
import 'vue-slider-component/theme/default.css'
import $ from 'jquery'

export default {
  name: "chanPolly",
  //props: ["result"],
  props: {
    chanPolly: Object,
    error:{
      type: Boolean
    } 
  },
  data() {
    return {
      selectValues:  ["Danish", "Dutch", "Australian English", "British English", "Indian English", "US English", "Welsh English", "French", "Canadian French", "German", "Indian English", "Icelandic", "Italian", "Japanese", "Korean", "Norwegian", "Polish", "Portuguese", "Brazilian Portuguese", "Romanian", "Russian", "Castilian Spanish", "Mexican Spanish", "US Spanish", "Swedish", "Welsh"],
      DisplayValues: ["Danish", "Dutch", "English, Australian", "English, British", "English, Indian", "English, US", "English, Welsh", "French", "French, Canadian", "German", "Hindi", "Icelandic", "Italian", "Japanese", "Korean", "Norwegian", "Polish", "Portuguese", "Portuguese, Brazilian", "Romanian", "Russian", "Spanish, Castilian", "Spanish, Mexican", "Spanish, US", "Swedish", "Welsh"],

      secondarySelectValues: [],
      LanguageName: '',
      annotationValue: '',
      VoiceSelect: this.chanPolly.VoiceId,
      selectValue: 'British English',
      delayvalue: 0,
      delayoptions: {
        dotSize: 14,
        width: 'auto',
        height: 4,
        direction: 'ltr',
	      data: null,
        min: 0,
        max: 10,
        interval: 1,
        disabled: false,
        clickable: true,
        duration: 0.5,
        adsorb: false,
        lazy: false,
        tooltip: 'focus',
        tooltipPlacement: 'top',
        tooltipFormatter: void 0,
        useKeyboard: false,
        enableCross: true,
        fixed: false,
        minRange: void 0,
        maxRange: void 0,
        order: true,
        marks: false,
        dotOptions: void 0,
        process: true,
        dotStyle: void 0,
        railStyle: void 0,
        processStyle: void 0,
        tooltipStyle: void 0,
        stepStyle: void 0,
        stepActiveStyle: void 0,
        labelStyle: void 0,
        labelActiveStyle: void 0,
      },
      timbrevalue: 0,
      timbreoptions: {
        dotSize: 14,
        width: 'auto',
        height: 4,
        direction: 'ltr',
	      data: null,
        min: -50,
        max: 100,
        interval: 1,
        disabled: false,
        clickable: true,
        duration: 0.5,
        adsorb: false,
        lazy: false,
        tooltip: 'focus',
        tooltipPlacement: 'top',
        tooltipFormatter: void 0,
        useKeyboard: false,
        enableCross: true,
        fixed: false,
        minRange: void 0,
        maxRange: void 0,
        order: true,
        marks: false,
        dotOptions: void 0,
        process: true,
        dotStyle: void 0,
        railStyle: void 0,
        processStyle: void 0,
        tooltipStyle: void 0,
        stepStyle: void 0,
        stepActiveStyle: void 0,
        labelStyle: void 0,
        labelActiveStyle: void 0,
      },
      showSSML: false,
      htmlSSML: ""
    };
  },
  components: {
    "selectchannel": SelectChannel,
    VueSlider
  },
  computed: {},
  methods: {    
    
    markword(className) {
      document.execCommand(
        "insertHTML",
        false,
        "<span class='" + className + "'>" + document.getSelection() + "</span>"
      );
    },

    markTimbre(className) {
      //var addtim = $("#storlek_testet").val();
      document.execCommand(
        "insertHTML",
        false,
        "<span class='" +
          className +
          "' data-last-value='" +
          this.timbrevalue +
          "'>" +
          document.getSelection() +
          "</span/>"
      );
    },

    insertDelay() {
      //var tmDelay = $("#delay").val();
      document.execCommand(
        "insertHTML",
        false,
        "<i class='fa fa-clock-o' contenteditable='false' data-last-value='" +
          this.delayvalue +
          "'/>"
      );
      //$("#delayslider").slider("value", 0);
      //$("#delay").val(0);
      this.delayvalue = 0;
      this.geteditcontent()
      this.$emit('changessml', this.parseSsml(this.htmlSSML))
      this.toggleDelay();
    },

    insertBreath(breath) {
      document.execCommand(
        "insertHTML",
        false,
        "<i class='fa fa-heartbeat' contenteditable='false' id='breath" +
          breath +
          "' />"
      );
      this.geteditcontent()
      this.$emit('changessml', this.parseSsml(this.htmlSSML))
      this.toggleBreathMenu();
    },

    emphasis() {
      this.markword("emphasis");
      this.geteditcontent()
      this.$emit('changessml', this.parseSsml(this.htmlSSML))
    },

    whisper() {
      this.markword("whisper");
      this.geteditcontent()
      this.$emit('changessml', this.parseSsml(this.htmlSSML))
    },

    soft() {
      this.markword("soft");
      this.geteditcontent()
      this.$emit('changessml', this.parseSsml(this.htmlSSML))
    },

    drc() {
      this.markword("drc");
      this.geteditcontent()
      this.$emit('changessml', this.parseSsml(this.htmlSSML))
    },

    timbre() {
      this.markTimbre("timbre");
      // $("#storlekslider").slider("value", 0);
      // $("#storlek_testet").val(0);
      this.timbrevalue = 0;
      this.geteditcontent()
      this.$emit('changessml', this.parseSsml(this.htmlSSML))
      $(".choose-timbre").toggle("slow");
    },

    pitchUp() {
      this.markword("pitch-up");
      this.geteditcontent()
      this.$emit('changessml', this.parseSsml(this.htmlSSML))
    },

    pitchDown() {
      this.markword("pitch-down");
      this.geteditcontent()
      this.$emit('changessml', this.parseSsml(this.htmlSSML))
    },

    speed(pace) {
      this.markword("speed-pace-" + pace);
      this.geteditcontent()
      this.$emit('changessml', this.parseSsml(this.htmlSSML))
      this.toggleSpeedMenu();
    },

    volmue(pace) {
      this.markword("volume-" + pace);
      this.toggleVolume();
      this.geteditcontent()
      this.$emit('changessml', this.parseSsml(this.htmlSSML))
    },

    preventPastOfHtmlTags() {
      document
        .querySelector("div[contenteditable]")
        .addEventListener("paste", function(e) {
          e.preventDefault();
          var text = e.clipboardData.getData("text/plain");
          document.execCommand("insertHTML", false, text);
        });
    },

    ssmlReveal() {
      this.showSSML = ! this.showSSML;
      
        let edref = "vueeditor" + this.chanPolly.id + "-" + this.chanPolly.db;
        this.$emit('changessml', this.parseSsml(this.$refs[edref].innerHTML))
      
    },

    toggleSpeedMenu() {
      $(".choose-speed").toggle("fast");
    },

    toggleBreathMenu() {
      $(".choose-breathSpeed").toggle("fast");
    },

    toggleTimbre() {
      $(".choose-timbre").toggle("slow");
    },

    toggleVolume() {
      $(".choose-volume").toggle("slow");
    },

    toggleDelay() {
      $(".choose-delay").toggle("slow");
    },

    parseSsml(evt) {

      var $newContent = $("<p/>");
      /* Wrap text */
      //$newContent.append(html);
      $newContent.append(evt);

      /* replace nbsp */
      $newContent.html(function(i, html) {
        return html.replace(/&nbsp;/g, " ");
      });

      /* replace linebreaks */
      $newContent.find("p").each(function() {
        if ($.trim($(this).text()) == "") {
          $(this).remove();
        }
      });

      /* replace pause */
      $newContent.find("br").replaceWith(function() {
        return "";
      });

      /* replace strong */
      $newContent.find(".emphasis").replaceWith(function() {
        return '<emphasis level="strong">' + this.innerHTML + "</emphasis>";
      });

      /* replace whisper */
      $newContent.find(".whisper").replaceWith(function() {
        return (
          '<amazon:effect name="whispered">' + this.innerHTML + "</amazon>"
        );
      });

      /* replace whisper */
      $newContent.find(".soft").replaceWith(function() {
        return (
          '<amazon:effect phonation="soft">' + this.innerHTML + "</amazon>"
        );
      });

      /* replace timbre */
      $newContent.find(".timbre").replaceWith(function() {
        var tmRange = this.getAttribute("data-last-value");
        return (
          '<amazon:effect vocal-tract-length="' +
          tmRange +
          "%" +
          '">' +
          this.innerHTML +
          "</amazon>"
        );
      });

      /* replace drc*/
      $newContent.find(".drc").replaceWith(function() {
        return '<amazon:effect name="drc">' + this.innerHTML + "</amazon>";
      });

      /* replace pause */
      $newContent.find(".fa-clock-o").replaceWith(function() {
        var tmDelay = this.getAttribute("data-last-value");
        return '<break time="' + tmDelay + 's"></break>';
      });

      /* replace pitch up */
      $newContent.find(".pitch-up").replaceWith(function() {
        return '<prosody pitch="+3st">' + this.innerHTML + "</prosody>";
      });

      /* replace pitch up */
      $newContent.find(".pitch-down").replaceWith(function() {
        return '<prosody pitch="-3st">' + this.innerHTML + "</prosody>";
      });

      /* replace speed slow*/
      $newContent.find(".speed-pace-slow").replaceWith(function() {
        return '<prosody rate="slow">' + this.innerHTML + "</prosody>";
      });

      /* replace speed medium*/
      $newContent.find(".speed-pace-medium").replaceWith(function() {
        return '<prosody rate="medium">' + this.innerHTML + "</prosody>";
      });

      /* replace speed fast*/
      $newContent.find(".speed-pace-fast").replaceWith(function() {
        return '<prosody rate="fast">' + this.innerHTML + "</prosody>";
      });

      /* Amazon breath speed settings */
      /* replace speed slow*/
      $newContent.find("#breathslow").replaceWith(function() {
        return '<amazon:breath duration="short" volume="loud"/>';
      });

      /* replace speed medium*/
      $newContent.find("#breathmedium").replaceWith(function() {
        return '<amazon:breath duration="medium" volume="medium"/>';
      });

      /* replace speed fast*/
      $newContent.find("#breathfast").replaceWith(function() {
        return '<amazon:breath duration="long" volume="medium"/>';
      });

      /* volume */
      $newContent.find(".volume-silent").replaceWith(function() {
        return '<prosody volume="silent">' + this.innerHTML + "</prosody>";
      });

      /* volume */
      $newContent.find(".volume-x-soft").replaceWith(function() {
        return '<prosody volume="x-soft">' + this.innerHTML + "</prosody>";
      });

      /* volume */
      $newContent.find(".volume-soft").replaceWith(function() {
        return '<prosody volume="soft">' + this.innerHTML + "</prosody>";
      });
      /* volume */
      $newContent.find(".volume-medium").replaceWith(function() {
        return '<prosody volume="medium">' + this.innerHTML + "</prosody>";
      });
      /* volume */
      $newContent.find(".volume-loud").replaceWith(function() {
        return '<prosody volume="loud">' + this.innerHTML + "</prosody>";
      });
      /* volume */
      $newContent.find(".volume-x-loud").replaceWith(function() {
        return '<prosody volume="x-loud">' + this.innerHTML + "</prosody>";
      });


      return $newContent[0].innerHTML;
    },

    sendSsml() {
      // var tempval = this.parseSsml();
      // console.log(tempval)
      // return "<speak>" + tempval[0].innerHTML + "</speak>";
     // return this.chanPolly.SSML;
      this.geteditcontent()
     this.$emit('changessml', this.parseSsml(this.htmlSSML))
    //  console.log(this.chanPolly)
     this.$emit('playmessage',this.chanPolly)
    },
    save() {
      this.geteditcontent()
      this.$emit('changessml', this.parseSsml(this.htmlSSML))
      this.$emit("sendresult");
    },
    handleChange: function() {
      var url = `${window.location.protocol}//${
        window.location.host
      }/api/awsdll`;
      var dropdown = event.target.value;
      this.secondarySelectValues = [];

       var self = this;

      $.getJSON(url, function(data) {
        var key = dropdown;

        $.each(data.Voices, function(eachkey, entry) {
          switch (key) {
            case entry.LanguageName:
              self.secondarySelectValues.push(entry.Name);              
              self.VoiceSelect = self.secondarySelectValues[0];
              self.$emit('voiceUpdated',self.VoiceSelect)
              break;
          }
        });
      });
    },
    content () {

      //  the content editor is loaded with v-html data from this.htmlSSML
      var html = ''
      html += this.htmlSSML
      return this.$sanitize(html)
      //return html
    },
    changeVoice() {
      this.$emit('voiceUpdated',this.VoiceSelect)
    },
    geteditcontent() {
      let db = this.chanPolly.db;
      let id = this.chanPolly.id;
      let edref = "vueeditor" + id + "-" + db;
      this.htmlSSML = this.$refs[edref].innerHTML
      //return this.$refs[edref].innerHTML
    },
    annotationchange() {
      this.$emit('annotationupdate', this.annotationValue)
    }
  },
  mounted() {
    this.annotationValue = this.chanPolly.annotation
    let db = this.chanPolly.db;
    let id = this.chanPolly.id;
    let edref = "vueeditor" + id + "-" + db;

    // this.$refs[edref].addEventListener("paste", function(e) {
    //   e.preventDefault();
    //   var text = e.clipboardData.getData("text/plain");
    //   document.execCommand("insertHTML", false, text);
    // });
  
    if(this.chanPolly.VoiceId){
      var url = `${window.location.protocol}//${window.location.host}/api/awsdll`;
      var dropdown = this.chanPolly.VoiceId;
      this.secondarySelectValues = [];
      var self = this;
      $.getJSON(url, function(data) {
        var key = dropdown;
        $.each(data.Voices, function(eachkey, entry) {
          switch (key) {
            case entry.Name:
              self.selectValue = entry.LanguageName;
              self.secondarySelectValues.push(entry.Name);              
              self.VoiceSelect = self.chanPolly.VoiceId;              
              break;
          }
        });
      });
    }
    else {
      var url = `${window.location.protocol}//${
        window.location.host
      }/api/awsdll`;

      this.secondarySelectValues = [];
      
      var self = this;

      $.getJSON(url, function(data) {
        var key = "British English";

        $.each(data.Voices, function(eachkey, entry) {
          switch (key) {
            case entry.LanguageName:
              self.secondarySelectValues.push(entry.Name);              
              self.VoiceSelect = self.secondarySelectValues[0];             
              break;
          }
        });
      });
    }
    if(this.chanPolly.SSML) {      
      
      this.htmlSSML = this.chanPolly.SSML;
    }
    else {
      this.htmlSSML = "<speak><p>" + this.chanPolly.displayData + "</p></speak>";
    }
  }
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
.editor {
  line-height:1.5rem;
  padding:none;
  padding:none;
}

.butmob {
  margin-bottom: .5rem;
}


.form-control, .custom-select {
font-size: 14px;
padding-left:.5rem;
}


.tagbox {
  padding-left:.8rem;
}

h4 {
  color: rgb(128, 128, 128);
  font-size: 1.1rem;
 
}

</style>
