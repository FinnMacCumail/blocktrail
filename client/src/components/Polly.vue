<template>
  <div class="container">
    <div class="row">
      <div class="col">
        <select id="first-choice" class="custom-select">
          <option value="Chinese Mandarin">Chinese Mandarin</option>
          <option value="Danish">Danish</option>
          <option value="Dutch">Dutch</option>
          <option value="Australian English">English, Australian</option>
          <option selected value="British English">
            English,
            British
          </option>
          <option value="Indian English">English, Indian</option>
          <option value="US English">English, US</option>
          <option value="Welsh English">English, Welsh</option>
          <option value="French">French</option>
          <option value="Canadian French">French, Canadian</option>
          <option value="German">German</option>
          <option value="Indian English">Hindi</option>
          <option value="Icelandic">Icelandic</option>
          <option value="Italian">Italian</option>
          <option value="Japanese">Japanese</option>
          <option value="Korean">Korean</option>
          <option value="Norwegian">Norwegian</option>
          <option value="Polish">Polish</option>
          <option value="Portuguese">Portuguese</option>
          <option value="Brazilian Portuguese">
            Portuguese,
            Brazilian
          </option>
          <option value="Romanian">Romanian</option>
          <option value="Russian">Russian</option>
          <option value="Castilian Spanish">Spanish, Castilian</option>
          <option value="Mexican Spanish">Spanish, Mexican</option>
          <option value="US Spanish">Spanish, US</option>
          <option value="Swedish">Swedish</option>
          <option value="Welsh">Welsh</option>
        </select>
      </div>
      <div class="col">
        <select id="second-choice" class="custom-select">
          <option>Emma</option>
          <option>Brian</option>
          <option>Amy</option>
        </select>
      </div>
    </div>

    <div class="start-page">
      <div class="spacing-tb">
        <div class="toolbar">
          <div class="row toolbar">
            <div class="col-sm">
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
          <div class="row toolbar">
            <div class="col-sm">
              <button
                class="buttons orange action-button"
                @click="soft"
                title="amazon soft"
              >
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
              <button
                class="buttons orange action-button"
                @click="whisper"
                title="amazon whisper"
              >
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
          <div class="row toolbar">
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
          <div class="row toolbar">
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
                <div id="storlekslider" class="toolbar"></div>
                <input
                  class="sliderinput"
                  type="text"
                  placeholder=".form-control-sm"
                  name="storlek"
                  id="storlek_testet"
                >
                <button
                  class="buttons orange action-button"
                  @click="timbre"
                  title="Timbre Speed"
                  id="timbreBut"
                >timbre</button>
              </div>
            </div>
          </div>
          <div class="row toolbar">
            <div class="col-sm">
              <div class="choose-delay toggle-visible">
                <div id="delayslider" class="toolbar"></div>
                <input
                  type="text"
                  class="sliderinput"
                  placeholder=".form-control-sm"
                  name="delay"
                  id="delay"
                >
                <button
                  class="buttons orange action-button"
                  @click="insertDelay"
                  title="Delay Speed"
                  id="delayBut"
                >Delay</button>
              </div>
            </div>
          </div>
          <div class="row toolbar">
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
        </div>
        <div contenteditable="true" class="editor">{{ Polly.SSML }}</div>
        <div class="output-wrapper">
          <div class="output"></div>
        </div>

        <div class="row">
          <div class="col-sm">
            <button
              class="buttons green action-button pull-left"
              @click="convertToSsml"
            >
              Show
              SSML
              <i class="fa fa-code" aria-hidden="true"></i>
            </button>
          </div>
          <div class="col-sm">
            <div class="credits small">
              <button
                class="buttons red pull-right"
                @click="sendSsml"
                id="myButton"
              >PLAY</button>
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col">
            <a href="https://docs.aws.amazon.com/polly/latest/dg/supported-ssml.html">
              Information
              about SSML Tags...
            </a>
          </div>
        </div>

        <div class="row tagbox">
          <div class="col-md-9">
            <h3>DDBC channels</h3>
            <!-- Default inline 1-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                id="defaultInline1"
                name="radioChannel"
                value="1"
              >
              <label class="custom-control-label" for="defaultInline1">Love</label>
            </div>

            <!-- Default inline 2-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                id="defaultInline2"
                name="radioChannel"
                value="2"
              >
              <label class="custom-control-label" for="defaultInline2">Adverts</label>
            </div>

            <!-- Default inline 3-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                id="defaultInline3"
                name="radioChannel"
                value="3"
              >
              <label class="custom-control-label" for="defaultInline3">Tales</label>
            </div>

            <!-- Default inline 4-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                id="defaultInline4"
                name="radioChannel"
                value="4"
              >
              <label class="custom-control-label" for="defaultInline4">Hello World</label>
            </div>

            <!-- Default inline 5-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                id="defaultInline5"
                name="radioChannel"
                value="5"
              >
              <label class="custom-control-label" for="defaultInline5">Memorials</label>
            </div>

            <!-- Default inline 5-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                id="defaultInline6"
                name="radioChannel"
                value="6"
              >
              <label class="custom-control-label" for="defaultInline6">Poetry</label>
            </div>

            <!-- Default inline 5-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                id="defaultInline7"
                name="radioChannel"
                value="7"
              >
              <label class="custom-control-label" for="defaultInline7">Shout Out</label>
            </div>

            <!-- Default inline 5-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                id="defaultInline8"
                name="radioChannel"
                value="8"
              >
              <label class="custom-control-label" for="defaultInline8">Faith</label>
            </div>
          </div>

          <div class="col-md-3">
            <button class="buttons red bottomdiv" id="saveButton">SAVE</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "Polly",
  //props: ["result"],
  props: {
          Polly: Object
      },
// props: {
// MID:Number,
// SSML:String,
// TagName:String,
// VoiceId:String,
// annotation:String,
// block_hash:String,
// block_height:Number,
// block_timestamp:String,
// data_hash:String,
// db:Number,
// displayData:String,
// expanded:Boolean,
// id:Boolean,
// tags:String,
// transaction_hash:String,
// utf8_data:String
// },

  methods: {
    markword(className) {
          document.execCommand("insertHTML", false, "<span class='" + className + "'>" + document.getSelection() + "</span>");
    },

    markTimbre(className) {
        var addtim = $('#storlek_testet').val();
        document.execCommand("insertHTML", false, "<span class='" + className + "' data-last-value='" + addtim + "'>" + document.getSelection() + "</span/>");
    },

    insertDelay() {
        var tmDelay = $('#delay').val();
        document.execCommand("insertHTML", false, "<i class='fa fa-clock-o' contenteditable='false' data-last-value='" + tmDelay + "'/>");
        $("#delayslider").slider('value', 0);
        $("#delay").val(0);
        this.toggleDelay();
    },

    insertBreath(breath) {
        document.execCommand("insertHTML", false, "<i class='fa fa-heartbeat' contenteditable='false' id='breath" + breath + "' />");
        this.toggleBreathMenu();
    },

    emphasis() {
        this.markword("emphasis");
    },

    whisper() {
        this.markword("whisper");
    },

    soft() {
        this.markword("soft");
    },

    drc() {
        this.markword("drc");
    },

    timbre () {
        this.markTimbre("timbre");
        $("#storlekslider").slider('value', 0);
        $("#storlek_testet").val(0);
        $(".choose-timbre").toggle("slow");
    },

    pitchUp () {
        this.markword("pitch-up");
    },

    pitchDown () {
        this.markword("pitch-down");
    },

    speed (pace) {
        this.markword("speed-pace-" + pace);
        this.toggleSpeedMenu();
    },

    volmue (pace) {
        this.markword("volume-" + pace);
        this.toggleVolume();
    },

    preventPastOfHtmlTags () {
        document.querySelector("div[contenteditable]").addEventListener("paste", function (e) {
            e.preventDefault();
            var text = e.clipboardData.getData("text/plain");
            document.execCommand("insertHTML", false, text);
        });
    },
    convertToSsml () {

        var $newContent = this.parseSsml();

        $(".output").text("<speak>" + $newContent.html() + "</speak>");
    },

    passInSsml(Polly) {
        console.log(Polly)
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

    parseSsml() {
            var html = $(".editor").html();
            var $newContent = $("<p/>");

            /* Wrap text */
            $newContent.append(html);

            /* replace nbsp */
            $newContent.html(function (i, html) {
                return html.replace(/&nbsp;/g, ' ');
            });

            /* replace linebreaks */
            $newContent.find("p").each(function () {
                if ($.trim($(this).text()) == "") {
                    $(this).remove();
                }
            });

            /* replace pause */
            $newContent.find("br").replaceWith(function () {
                return '';
            })

            /* replace strong */
            $newContent.find(".emphasis").replaceWith(function () {
                return '<emphasis level="strong">' + this.innerHTML + "</emphasis>";
            })

            /* replace whisper */
            $newContent.find(".whisper").replaceWith(function () {
                return '<amazon:effect name="whispered">' + this.innerHTML + "</amazon>";
            })

            /* replace whisper */
            $newContent.find(".soft").replaceWith(function () {
                return '<amazon:effect phonation="soft">' + this.innerHTML + "</amazon>";
            })

            /* replace timbre */
            $newContent.find(".timbre").replaceWith(function () {
                var tmRange = this.getAttribute("data-last-value");
                return '<amazon:effect vocal-tract-length="' + tmRange + '%' + '">' + this.innerHTML + "</amazon>";
            })

            /* replace drc*/
            $newContent.find(".drc").replaceWith(function () {
                return '<amazon:effect name="drc">' + this.innerHTML + "</amazon>";
            })

            /* replace pause */
            $newContent.find(".fa-clock-o").replaceWith(function () {
                var tmDelay = this.getAttribute("data-last-value");
                return '<break time="' + tmDelay + 's"></break>';
            })

            /* replace pitch up */
            $newContent.find(".pitch-up").replaceWith(function () {
                return '<prosody pitch="+3st">' + this.innerHTML + "</prosody>";
            })

            /* replace pitch up */
            $newContent.find(".pitch-down").replaceWith(function () {
                return '<prosody pitch="-3st">' + this.innerHTML + "</prosody>";
            })

            /* replace speed slow*/
            $newContent.find(".speed-pace-slow").replaceWith(function () {
                return '<prosody rate="slow">' + this.innerHTML + "</prosody>";
            })

            /* replace speed medium*/
            $newContent.find(".speed-pace-medium").replaceWith(function () {
                return '<prosody rate="medium">' + this.innerHTML + "</prosody>";
            })

            /* replace speed fast*/
            $newContent.find(".speed-pace-fast").replaceWith(function () {
                return '<prosody rate="fast">' + this.innerHTML + "</prosody>";
            })

            /* Amazon breath speed settings */
            /* replace speed slow*/
            $newContent.find("#breathslow").replaceWith(function () {
                return '<amazon:breath duration="short" volume="loud"/>';
            })

            /* replace speed medium*/
            $newContent.find("#breathmedium").replaceWith(function () {
                return '<amazon:breath duration="medium" volume="medium"/>';
            })

            /* replace speed fast*/
            $newContent.find("#breathfast").replaceWith(function () {
                return '<amazon:breath duration="long" volume="medium"/>';
            })

            /* volume */
            $newContent.find(".volume-silent").replaceWith(function () {
                return '<prosody volume="silent">' + this.innerHTML + "</prosody>";
            })

            /* volume */
            $newContent.find(".volume-x-soft").replaceWith(function () {
                return '<prosody volume="x-soft">' + this.innerHTML + "</prosody>";
            })

            /* volume */
            $newContent.find(".volume-soft").replaceWith(function () {
                return '<prosody volume="soft">' + this.innerHTML + "</prosody>";
            })
            /* volume */
            $newContent.find(".volume-medium").replaceWith(function () {
                return '<prosody volume="medium">' + this.innerHTML + "</prosody>";
            })
            /* volume */
            $newContent.find(".volume-loud").replaceWith(function () {
                return '<prosody volume="loud">' + this.innerHTML + "</prosody>";
            })
            /* volume */
            $newContent.find(".volume-x-loud").replaceWith(function () {
                return '<prosody volume="x-loud">' + this.innerHTML + "</prosody>";
            })
            return $newContent;
        },

    
    sendSsml() {
       var tempval = ssml.helpers.parseSsml();
        //console.log(this)
        return "<speak>" + tempval[0].innerHTML + "</speak>";
    }
  },
  mounted() {
     //$(".editor").append("<p>{{ Polly.id }}</p>");    
  }
};




</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
.spacing-default {
  padding: 10px;
}

.spacing-lr {
  padding: 0 10px;
}

.spacing-tb {
  padding: 10px 0;
}

.fat {
  font-weight: bold;
}

a {
  text-decoration: none;
  color: #333;
}

i {
  font-style: normal;
}

a.underline {
  border-bottom: 1px solid #333;
}

p {
  margin: 5px 0 10px 0;
  max-width: 600px;
}

.xxlarge {
  font-size: 32px;
  line-height: 30px;
  font-weight: 100;
  margin-bottom: 10px;
  font-family: roboto;
}

.xlarge {
  font-size: 26px;
  line-height: 24px;
  font-weight: 100;
  margin-bottom: 5px;
  font-family: roboto;
}

.large {
  font-size: 20px;
  line-height: 18px;
  font-weight: 100;
  margin-bottom: 5px;
  font-family: roboto;
}

.small {
  font-size: 12px;
  line-height: 16px;
  font-weight: 100;
}

.align-right {
  float: right;
  vertical-align: baseline;
}

.hidden {
  display: none;
}

.show {
  display: inline-block;
}

.screenreader {
  position: absolute;
  left: -999em;
}

.mobile-text {
  display: none;
}

.fat {
  font-weight: bold;
}

abbr {
  border-bottom: none;
  font-style: normal;
  border: none;
}
.start-page {
  text-align: center;
}

.start-page p {
  max-width: none;
}

.ok {
  color: green;
}

.grey-text {
  color: #999;
}

.edit {
  color: darkred;
}

.down,
.error-text {
  color: red;
}

.extra-margin-l {
  margin-left: 10px;
}

.extra-margin-top {
  margin-top: 20px;
}

/* CUSTOM */
.choose-speed {
  margin-top: 10px;
}

.editor {
  min-height: 320px;
  background-color: #fff;
  border: 1px solid #ccc;
  font-size: 22px;
  line-height: 32px;
  text-align: left;
  display: inline-block;
  width: 100%;
  box-sizing: border-box;
  padding: 20px;
}

.editor .emphasis {
  font-weight: bold;
}

.editor .pitch-up {
  letter-spacing: -1px;
  border-bottom: 1px dashed #ccc;
}

.editor .pitch-down {
  letter-spacing: 5px;
  border-bottom: 1px dashed #ccc;
}

.editor .delay::before {
  font-family: FontAwesome;
  content: "\f00d";
}

.editor .speed-pace-fast {
  color: red;
}

.editor .speed-pace-slow {
  color: blue;
}

.editor .whisper {
  border-bottom: 1px dotted #ccc;
}

.editor .breath-pace-slow {
  color: yellowgreen;
}

.editor .volume-silent {
  color: #eaf7fb;
}

.editor .volume-x-soft,
.editor .speed-pace-slow {
  color: #c0e6f2;
}

.editor .volume-soft {
  color: #80cde5;
}

.editor .volume-medium,
.editor .speed-pace-medium {
  color: #5bc0de;
}

.editor .volume-loud {
  color: #1e7994;
}

.editor .volume-x-loud,
.editor .speed-pace-fast {
  color: #16566a;
}

.editor .soft {
  color: #f0ad4e;
}

.editor .timbre {
  color: #d58512;
}

.toolbar {
  margin-bottom: 10px;
  text-align: left;
}

.output {
  font-family: "Courier New", Courier, monospace;
  font-size: 16px;
  border: 1px dashed #ccc;
  padding: 20px;
}

.toggle-visible {
  display: none;
}

/* BUTTONS */
.buttons,
.allbuttons,
.savebuttons {
  outline: none;
  padding: 6px 12px;
  margin-bottom: 0;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.42857143;
  text-align: center;
  white-space: nowrap;
  vertical-align: middle;
  touch-action: manipulation;
  cursor: pointer;
  user-select: none;
  background-image: none;
  border: 1px solid transparent;
  border-radius: 4px;
  font-size: 18px;
  text-decoration: none;
  color: #fff;
  transition: background-color 0.3s ease;
  box-shadow: 1px 2px #ccc;
}

.buttons i {
  margin-left: 6px;
}

.buttons i.left {
  margin-left: 0;
}

.buttons.green,
.savebuttons {
  background-color: #5cb85c;
  border-color: #4cae4c;
}

.buttons.green:hover,
.savebuttons:hover {
  background-color: #449d44;
  border-color: #398439;
  box-shadow: none;
}

.buttons.red,
.allbuttons.red {
  background-color: #d9534f;
  border-color: #d43f3a;
}

.buttons.red:hover,
.allbuttons.red:hover {
  background-color: #c9302c;
  border-color: #ac2925;
}

.buttons.lightblue {
  background-color: #5bc0de;
  border-color: #46b8da;
}

.buttons.lightblue:hover {
  background-color: #31b0d5;
  border-color: #269abc;
  box-shadow: none;
}

.buttons.blue {
  background-color: #337ab7;
  border-color: #2e6da4;
}

.buttons.blue:hover {
  background-color: #286090;
  border-color: #204d74;
}

.buttons.orange {
  background-color: #f0ad4e;
  border-color: #eea236;
}

.buttons.orange:hover {
  background-color: #ec971f;
  border-color: #d58512;
}

.buttons.brown {
  background-color: #442b04;
  border-color: #070400;
}

.buttons.brown:hover {
  background-color: #824f0b;
  border-color: #6b3f04;
  box-shadow: none;
}

@media (min-width: 640px) {
  .xxlarge {
    font-size: 52px;
    line-height: 42px;
  }

  .xlarge {
    font-size: 32px;
    line-height: 28px;
  }

  .mobile-text {
    display: inline;
  }

  .spacing-default {
    padding: 40px 20px;
  }

  .spacing-lr {
    padding: 0 20px;
  }

  .spacing-tb {
    padding: 40px 0;
  }
}

#s2 {
  background-color: silver;
}

.sliderinput {
  width: 50px;
}

.awsdet {
  padding: 10px 10px;
  border-radius: 0px;
  background: #fff url("../assets/header-back.png") repeat;
  border-radius: 10px;
  box-shadow: inset 0px 0px 3px #eee;
  color: #777;
  border: 1px solid #eee;
}

.taghead {
  font-size: 1.5rem;
  line-height: 2 rem;
  margin-top: 0.5rem;
  margin-bottom: 0.5rem;
}

.tagbox {
  background-color: #fff;
  background-clip: border-box;
  border: 1px solid rgba(0, 0, 0, 0.125);
  border-radius: 0.25rem;
  flex: 1 1 auto;
  padding: 1.25rem;
  margin: 1rem 0 1rem 0;
}

.tagbox h3 {
  font-size: 2rem;
  margin-bottom: 0.8rem;
}

.tagbox h4 {
  font-size: 1.5rem;
  margin-bottom: 0.8rem;
}

.brown.bottomdiv,
.tx.bottomdiv {
  position: absolute;
  left: 0;
  bottom: 0;
}

.red.bottomdiv {
  position: absolute;
  bottom: 0;
}

#showres a:visited,
#showres a:visited,
#showres a:link,
#showres a:active {
  color: #333;
}
</style>
