var ssml = ssml || {};

ssml.vars = {
    firstTime: true
}

ssml.actions = {
    markword: function (className) {
        document.execCommand("insertHTML", false, "<span class='" + className + "'>" + document.getSelection() + "</span>");
    },

    markTimbre: function (className) {
        var addtim = $('#storlek_testet').val();
        document.execCommand("insertHTML", false, "<span class='" + className + "' data-last-value='" + addtim + "'>" + document.getSelection() + "</span/>");
    },

    insertDelay: function () {
        var tmDelay = $('#delay').val();
        document.execCommand("insertHTML", false, "<i class='fa fa-clock-o' contenteditable='false' data-last-value='" + tmDelay + "'/>");
        $("#delayslider").slider('value', 0);
        $("#delay").val(0);
        ssml.helpers.toggleDelay();
    },

    insertBreath: function (breath) {
        document.execCommand("insertHTML", false, "<i class='fa fa-heartbeat' contenteditable='false' id='breath" + breath + "' />");
        ssml.helpers.toggleBreathMenu();
    },

    emphasis: function () {
        ssml.actions.markword("emphasis");
    },

    whisper: function () {
        ssml.actions.markword("whisper");
    },

    soft: function () {
        ssml.actions.markword("soft");
    },

    drc: function () {
        ssml.actions.markword("drc");
    },

    timbre: function () {
        ssml.actions.markTimbre("timbre");
        $("#storlekslider").slider('value', 0);
        $("#storlek_testet").val(0);
        $(".choose-timbre").toggle("slow");
    },

    pitchUp: function () {
        ssml.actions.markword("pitch-up");
    },

    pitchDown: function () {
        ssml.actions.markword("pitch-down");
    },

    speed: function (pace) {
        ssml.actions.markword("speed-pace-" + pace);
        ssml.helpers.toggleSpeedMenu();
    },

    volmue: function (pace) {
        ssml.actions.markword("volume-" + pace);
        ssml.helpers.toggleVolume();
    },

    preventPastOfHtmlTags: function () {
        document.querySelector("div[contenteditable]").addEventListener("paste", function (e) {
            e.preventDefault();
            var text = e.clipboardData.getData("text/plain");
            document.execCommand("insertHTML", false, text);
        });
    },
    convertToSsml: function () {

        var $newContent = ssml.helpers.parseSsml();

        $(".output").text("<speak>" + $newContent.html() + "</speak>");
    },

    sendSsml: function () {
        var tempval = ssml.helpers.parseSsml();
        //console.log(this)
        return "<speak>" + tempval[0].innerHTML + "</speak>";
    }
}

ssml.listners = {
    actionbuttons: function () {
        $(".action-button").on("click", function (event) {
            event.preventDefault();
            var action = $(this).data("action");
            eval(action);
        });
    },

    clearTextInput: function () {
        $(".editor").on("focus", function (event) {
            if (ssml.vars.firstTime) {
                ssml.vars.firstTime = false;
                $(this).find("p").empty().html("&nbsp;");
            }
        });
    },

    getUtfData: function () {
        //var db = getUrlParameter('db');
        var mid = getUrlParameter('mid');
        var chid = getUrlParameter('chid');

        var url = `${window.location.protocol}//${window.location.host}/api/geteditdata?mid=${mid}&chid=${chid}`

        function getUrlParameter(name) {
            name = name.replace(/[\[]/, '\\[').replace(/[\]]/, '\\]');
            var regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
            var results = regex.exec(location.search);
            return results === null ? '' : decodeURIComponent(results[1].replace(/\+/g, ' '));
        };

        fetch(url, { method: 'get', headers: getAuthHeaders() })
                .then((resp) => resp.json())
                .then(function (res) {

                    let dataset = res;
                    console.log(dataset);
                    
                        dataset.map(function (data) {
                            $(".editor").append("<p>" + data.SSML + "</p>");
                            $("#taginput").val(data.TagName);  
                            var $select = $('#second-choice');
                            $select.find('option').remove();                    
                            $('<option>').val(data.VoiceId).text(data.VoiceId).appendTo($select);
                            $("input[name=radioChannel][value=" + data.TAGID + "]").attr('checked', 'checked');
                            for(i=1; i < data.maxsort+1; i++) {
                                $('<option>').val(i).text(i).appendTo("#sortdll");
                            }
                            $("#sortdll").val(data.SORTID);

                            $('input[type=radio][name=radioChannel]').change(function() {
                                if (this.value == data.TAGID) {
                                    $("#sortdll").show();
                                    $(".tagbox h4").show();
                                }
                                else {
                                    $("#sortdll").hide();
                                    $(".tagbox h4").hide();
                                }
                            });
    

                        })

                        
                })
                .catch(function (error) {
                    console.log(JSON.stringify(error));
                });

    }
},

    ssml.helpers = {
        toggleSpeedMenu: function () {
            $(".choose-speed").toggle("fast");
        },
        toggleBreathMenu: function () {
            $(".choose-breathSpeed").toggle("fast");
        },
        toggleTimbre: function () {
            $(".choose-timbre").toggle("slow");
        },
        toggleVolume: function () {
            $(".choose-volume").toggle("slow");
        },
        toggleDelay: function () {
            $(".choose-delay").toggle("slow");
        },
        parseSsml: function () {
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
        }
    },

    ssml.init = function () {
        this.listners.actionbuttons();
        //this.listners.clearTextInput();
        this.listners.getUtfData();
        this.actions.preventPastOfHtmlTags();
        document.execCommand("defaultParagraphSeparator", false, "p");
    }

$(function () {
    "use strict";

    $("#storlekslider").slider({
        range: "max",
        min: -50,
        max: 100,
        value: 0,
        slide: function (event, ui) {
            $("#storlek_testet").val(ui.value);
            $(ui.value).val($('#storlek_testet').val());
        }
    });
    $("#storlek_testet").val($("#storlekslider").slider("value"));

    $("#delayslider").slider({
        range: "max",
        min: 0,
        max: 10,
        value: 0,
        slide: function (event, ui) {
            $("#delay").val(ui.value);
            $(ui.value).val($('#delay').val());
        }
    });
    $("#delay").val($("#delayslider").slider("value"));

    ssml.init();

});

const button = document.getElementById('myButton');
button.addEventListener('click', function (e) {

    const url = `${window.location.protocol}//${window.location.host}/play`

    var ss = ssml.actions.sendSsml();

    const body = {
        voicedId: $("#second-choice").val().normalize('NFD').replace(/[\u0300-\u036f]/g, ""),
        data: ss
    }

    const headers = new Headers()
    headers.append('Accept', 'application/json')
    headers.append('Content-Type', 'application/json')

    window.AudioContext = window.AudioContext || window.webkitAudioContext;
    const context = new AudioContext();

    function process(Data) {
        const source = context.createBufferSource();
        context.decodeAudioData(Data, (buffer) => {
            source.buffer = buffer;
            source.connect(context.destination);
            source.start(context.currentTime);
        });
    }

    const request = new XMLHttpRequest();
    request.open('POST', url, true);
    request.responseType = 'arraybuffer';

    request.onload = function onLoad() {
        const Data = request.response;
        process(Data);
    };

    request.setRequestHeader(
        'Content-Type', 'application/json;charset=UTF-8');

    request.send(JSON.stringify(body));

});

