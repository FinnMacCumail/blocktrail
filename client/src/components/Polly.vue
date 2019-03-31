<template>
  <div class="container">
    <div class="row">
      <div class="col">
        <select id="first-choice" class="custom-select" @change="onFirstChange($event)">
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
        <select id="second-choice" class="custom-select" v-model="Polly.VoiceId" :ref="'sc'+ this.Polly.db + '-' + this.Polly.id">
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
                <div
                  id="storlekslider"
                  class="toolbar"
                  :ref="'storlekslider' + Polly.id + '-' + Polly.db"
                ></div>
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
        <div contenteditable="true" class="editor" :ref="'vueeditor' + Polly.id + '-' + Polly.db">
          <!-- <span v-if="this.Polly.SSML">{{ this.Polly.SSML }}</span>
          <span v-else>{{ this.Polly.displayData }}</span>-->
        </div>
        <div class="output-wrapper">
          <div class="output"></div>
        </div>

        <div class="row">
          <div class="col-sm">
            <button class="buttons green action-button pull-left" @click="convertToSsml">
              Show
              SSML
              <i class="fa fa-code" aria-hidden="true"></i>
            </button>
          </div>
          <div class="col-sm">
            <div class="credits small">
              <button class="buttons red pull-right" @click="sendSsml" id="myButton">PLAY</button>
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
                :id="this.Polly.id"
                value="love"
                v-model="Polly.TagName"
              >
              <label class="custom-control-label" for="defaultInline1">Love</label>
            </div>

            <!-- Default inline 2-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                :id="this.Polly.id"
                value="adverts"
                v-model="Polly.TagName"
              >
              <label class="custom-control-label" for="defaultInline2">Adverts</label>
            </div>

            <!-- Default inline 3-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                :id="this.Polly.id"
                value="tales"
                v-model="Polly.TagName"
              >
              <label class="custom-control-label" for="defaultInline3">Tales</label>
            </div>

            <!-- Default inline 4-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                :id="this.Polly.id"
                value="hello-world"
                v-model="Polly.TagName"
              >
              <label class="custom-control-label" for="defaultInline4">Hello World</label>
            </div>

            <!-- Default inline 5-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                :id="this.Polly.id"
                value="memorials"
                v-model="Polly.TagName"
              >
              <label class="custom-control-label" for="defaultInline5">Memorials</label>
            </div>

            <!-- Default inline 5-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                :id="this.Polly.id"
                value="poetry"
                v-model="Polly.TagName"
              >
              <label class="custom-control-label" for="defaultInline6">Poetry</label>
            </div>

            <!-- Default inline 5-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                :id="this.Polly.id"
                value="shout-out"
                v-model="Polly.TagName"
              >
              <label class="custom-control-label" for="defaultInline7">Shout Out</label>
            </div>

            <!-- Default inline 5-->
            <div class="custom-control custom-radio custom-control-inline">
              <input
                type="radio"
                class="custom-control-input"
                :id="this.Polly.id"
                value="faith"
                v-model="Polly.TagName"
              >
              <label class="custom-control-label" for="defaultInline8">Faith</label>
            </div>
          </div>

          <div class="col-md-3">
            <!-- {{ this.Polly.TagName }}, {{ this.Polly.annotation }} -->
            <button class="buttons red bottomdiv" id="saveButton" @click="save">SAVE</button>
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
  computed: {},
  methods: {
    initsliders() {
      // console.log("initsliders called")
      // console.log(this.$refs)
    },
    markword(className) {
      document.execCommand(
        "insertHTML",
        false,
        "<span class='" + className + "'>" + document.getSelection() + "</span>"
      );
    },

    markTimbre(className) {
      var addtim = $("#storlek_testet").val();
      document.execCommand(
        "insertHTML",
        false,
        "<span class='" +
          className +
          "' data-last-value='" +
          addtim +
          "'>" +
          document.getSelection() +
          "</span/>"
      );
    },

    insertDelay() {
      var tmDelay = $("#delay").val();
      document.execCommand(
        "insertHTML",
        false,
        "<i class='fa fa-clock-o' contenteditable='false' data-last-value='" +
          tmDelay +
          "'/>"
      );
      $("#delayslider").slider("value", 0);
      $("#delay").val(0);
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

    timbre() {
      this.markTimbre("timbre");
      $("#storlekslider").slider("value", 0);
      $("#storlek_testet").val(0);
      $(".choose-timbre").toggle("slow");
    },

    pitchUp() {
      this.markword("pitch-up");
    },

    pitchDown() {
      this.markword("pitch-down");
    },

    speed(pace) {
      this.markword("speed-pace-" + pace);
      this.toggleSpeedMenu();
    },

    volmue(pace) {
      this.markword("volume-" + pace);
      this.toggleVolume();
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

    convertToSsml() {
      var $newContent = this.parseSsml();

      $(".output").text("<speak>" + $newContent.html() + "</speak>");
    },

    passInSsml(Polly) {
      console.log(Polly);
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
      return $newContent;
    },

    sendSsml() {
      var tempval = ssml.helpers.parseSsml();
      //console.log(this)
      return "<speak>" + tempval[0].innerHTML + "</speak>";
    },
    onFirstChange(event) {
      console.log(event.target.value);
      var url = `${window.location.protocol}//${window.location.host}/api/awsdll`;

      var $dropdown = event.target.value;
      $.getJSON(url, function(data) {
        console.log(data);
        var key = $dropdown;
        var vals = [];

        $.each(data.Voices, function(eachkey, entry) {
          switch (key) {
            case entry.LanguageName:
              vals.push(entry.Name);
              break;
            case "base":
              vals = ["Please choose from above"];
          }
        });

        //let sec = 'sc'+ this.Polly.db + '-' + this.Polly.id
        //console.log(this.$refs[sec]);
        //console.log(sec)
      //   var $secondChoice = $("#second-choice");
      //   $secondChoice.empty();
      //   $.each(vals, function(index, value) {
      //     $secondChoice.append("<option>" + value + "</option>");
      //   });

         console.log(vals);
      });
    },
    save() {
      console.log("save button clicked")
      this.$emit('sendresult')
      //console.log(this.Polly)
    }
  },
  mounted() {
    // console.log(this.Polly)

    //this.preventPastOfHtmlTags();

    //$(".editor").append("<p>" + this.Polly.SSML + "</p>");
    //console.log(this.$refs)
    let db = this.Polly.db;
    let id = this.Polly.id;

    let edref = "vueeditor" + id + "-" + db;
    //console.log(edref)
    //console.log(this.$refs[edref])

    this.$refs[edref].addEventListener("paste", function(e) {
      e.preventDefault();
      var text = e.clipboardData.getData("text/plain");
      document.execCommand("insertHTML", false, text);
    });

    if (this.Polly.SSML) {
      //document.execCommand("insertHTML", false, text);
      this.$refs[edref].append("<p>" + this.Polly.SSML + "</p>");
    } else {
      this.$refs[edref].append("<p>" + this.Polly.displayData + "</p>");
    }

    this.initsliders();
  }
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
</style>
