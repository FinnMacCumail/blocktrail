<template>
  <div>
    <div class="row">
      <div class="col">
        <!-- <select id="first-choice" class="custom-select" @change="onFirstChange($event)"> -->
        <select class="form-control" @change="handleChange" v-model="LanguageName">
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
            v-for="secondarySelectValue in getawsvoices()"
            :value="secondarySelectValue"
            :key="secondarySelectValue" :selected="VoiceSelect"
          >{{ secondarySelectValue }}  </option>
        </select>
      </div>
      
    </div>

    <div class="start-page">  
         
        
        <!-- <div contenteditable="true" class="editor" :ref="'vueeditor' + Polly.id + '-' + Polly.db" v-html="content()" @blur="highlightContent"> -->
        <div contenteditable="true" class="editor butmob" :ref="'vueeditor' + Polly.id + '-' + Polly.db" v-html="content()">
        </div>
        <div class="output-wrapper" v-if="this.showSSML">
          <div class="output">{{ this.Polly.SSML }} </div>
        </div>

        <div class="row butmob">   
          <div class="col-sm d-flex justify-content-between">       
            
              <button class="buttons green" @click="sendSsml" id="myButton">PLAY</button>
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
              <selectchannel :selectedUserRating="Polly.TagName" :error="error"></selectchannel>
            </div>
            <div class="d-flex flex-column justify-content-end">
              <button class="buttons red bottomdiv" id="saveButton" @click="save">SAVE</button>
            </div>         
        </div> -->
        <div>          
            <div class="d-flex flex-column d-flex justify-content-start">
              <h4 class="d-flex align-items-start">channels</h4>
              <selectchannel :selectedUserRating="Polly.TagName" :error="error"></selectchannel>
            </div>
            <div class="d-flex flex-column justify-content-end">
              <button class="buttons green bottomdiv" id="saveButton" @click="save">SAVE</button>
            </div>         
        </div>
      </div>
    </div>
</template>

<script>
import SelectChannel from './selectChannel'

import 'vue-slider-component/theme/default.css'
import $ from 'jquery'

export default {
  name: "Polly",
  //props: ["result"],
  props: {
    Polly: Object,
    error:{
      type: Boolean
    },
  },
  data() {
    return {
      selectValues:  ["Chinese Mandarin","Danish", "Dutch", "Australian English", "British English", "Indian English", "US English", "Welsh English", "French", "Canadian French", "German", "Indian English", "Icelandic", "Italian", "Japanese", "Korean", "Norwegian", "Polish", "Portuguese", "Brazilian Portuguese", "Romanian", "Russian", "Castilian Spanish", "Mexican Spanish", "US Spanish", "Swedish", "Welsh"],
      DisplayValues: ["Chinese Mandarin","Danish", "Dutch", "English, Australian", "English, British", "English, Indian", "English, US", "English, Welsh", "French", "French, Canadian", "German", "Hindi", "Icelandic", "Italian", "Japanese", "Korean", "Norwegian", "Polish", "Portuguese", "Portuguese, Brazilian", "Romanian", "Russian", "Spanish, Castilian", "Spanish, Mexican", "Spanish, US", "Swedish", "Welsh"],

      secondarySelectValues: [],
      LanguageName: '',
      annotationValue: '',
      VoiceSelect: this.Polly.VoiceId,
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
    "selectchannel": SelectChannel
  },
  computed: {
   
  },
  methods: {    
     getawsvoices() {
        if(this.Polly.VoiceId) {
          search = this.$store.getters.getaws.find(item => item.Name === this.Polly.VoiceId)
          if(search) {            
            this.LanguageName = search.LanguageName
          }
      }
      else
      {
          this.LanguageName = "British English"
          this.VoiceSelect = "Amy"
      }

      // old way using forEach
      // this.$store.getters.getaws.forEach(element => {
      //   if(element.LanguageName === this.LanguageName) {
      //     newArray.push(element.Name)
      //   }
      // });

      // new way using Es6 arrow functions!
      var finished = this.$store.getters.getaws.filter(item => {
        return item.LanguageName === this.LanguageName
      }).map(awsvoice => awsvoice.Name)

      return finished
    },
    handleChange: function() {
      
      var key = event.target.value;
      this.secondarySelectValues = [];

      this.secondarySelectValues = this.$store.getters.getaws.filter(item => {
        return item.LanguageName === key
      }).map(awsvoice => awsvoice.Name)

      this.VoiceSelect = this.secondarySelectValues[0];
      this.$emit('voiceUpdated',this.VoiceSelect)
    },

    changeVoice() {
      this.$emit('voiceUpdated',this.VoiceSelect)
    },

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
      
        let edref = "vueeditor" + this.Polly.id + "-" + this.Polly.db;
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

      //console.log(evt)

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
     // return this.Polly.SSML;
      //this.geteditcontent()
     //this.$emit('changessml', this.parseSsml(this.htmlSSML))
    //  console.log(this.Polly)
     this.$emit('playmessage',this.Polly)
    },
    save() {
      this.geteditcontent()
      this.$emit('changessml', this.parseSsml(this.htmlSSML))
      this.$emit("sendresult");
    },    
    content () {

      //  the content editor is loaded with v-html data from this.htmlSSML
      var html = ''
      html += this.htmlSSML
      return this.$sanitize(html)
      //return html
    },
    geteditcontent() {
      let db = this.Polly.db;
      let id = this.Polly.id;
      let edref = "vueeditor" + id + "-" + db;
      this.htmlSSML = "<speak>" + this.$refs[edref].innerHTML + "</speak>"
      //return this.$refs[edref].innerHTML
    },
    annotationchange() {
      this.$emit('annotationupdate', this.annotationValue)
    },
  },
  created() {

    this.annotationValue = this.Polly.annotation

    // var url = `${window.location.protocol}//${window.location.host}/api/awsdll`;
    // var self = this;
    // if(this.Polly.VoiceId){
      
    //   var dropdown = this.Polly.VoiceId;
    //   this.secondarySelectValues = [];
      
      
    //   $.getJSON(url, function(data) {
    //     var key = dropdown;
        
    //     $.each(data.Voices, function(eachkey, entry) {
    //       switch (key) {
    //         case entry.Name:
    //           self.selectValue = entry.LanguageName;
    //           self.secondarySelectValues.push(entry.Name);              
    //           self.VoiceSelect = self.Polly.VoiceId;              
    //           break;
    //       }
    //     });
    //   });
    // }
    // else {

    //   this.secondarySelectValues = [];
      
    //   $.getJSON(url, function(data) {
    //     var key = "British English";

    //     $.each(data.Voices, function(eachkey, entry) {
    //       switch (key) {
    //         case entry.LanguageName:
    //           self.secondarySelectValues.push(entry.Name);              
    //           self.VoiceSelect = self.secondarySelectValues[0];             
    //           break;
    //       }
    //     });
    //   });
    // }
    if(this.Polly.SSML) {      
      
      this.htmlSSML = "<speak>" + this.Polly.SSML + "</speak>";
    }
    else {
      this.htmlSSML = "<speak><p>" + this.Polly.displayData + "</p></speak>";
    }    
  },
  mounted() {
    //  if(this.Polly.VoiceId) {
    //   //this.VoiceSelect = this.LanguageName;  
    //   console.log("has value - " + this.Polly.VoiceId + " " + this.LanguageName)
    // }
    // else {
    //   //this.VoiceSelect = this.secondarySelectValues[0]
    //   console.log("doesn't have value - " + this.Polly.VoiceId + " " + this.LanguageName)
    // }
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
.bottomdiv {
  margin-bottom:1rem;
}
</style>
