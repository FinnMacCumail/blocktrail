<template>
<div>
    <div class="row">
        <div class="col">
            <select class="form-control" @change="handleChange" v-model="countryCode">
                <option v-for="(selectValue, index) in getcountryCode" :value="selectValue" :key="index">{{ getdisplay[index] }}</option>
            </select>
        </div>
        <div class="col">
            <select class="custom-select" v-model="VoiceSelect" id="second-choice" @change="changeVoice()">
                <option v-for="secondarySelectValue in getawsvoices()" :value="secondarySelectValue" :key="secondarySelectValue" :selected="VoiceSelect">{{ secondarySelectValue }}
                </option>
            </select>
        </div>
    </div>

    <div class="start-page">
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
            <textarea v-model="annotationValue" rows="3" class="form-control" aria-label="annotation" @change="annotationchange"></textarea>
        </div>
        <div>
            <div class="d-flex flex-column d-flex justify-content-start">
                <h4 class="d-flex align-items-start">
                    channels
                    <a tabindex="0" role="button" data-toggle="popover" data-trigger="focus" title="DDBC Channels" data-content="Select a Channel from the list below to associate the saved message with a DDBC Channel">
                        <font-awesome-icon icon="info-circle" aria-hidden="true" class="mr" /></a>
                </h4>
                <selectchannel :selectedUserRating="Polly.ChanId" :error="error"></selectchannel>
            </div>
            <div class="d-flex flex-column justify-content-end">
                <button class="buttons green bottomdiv" id="saveButton" @click="save">
                    SAVE
                </button>
            </div>
        </div>
    </div>
</div>
</template>

<script>
import SelectChannel from "./selectChannel";

import $ from "jquery";

export default {
    name: "Polly",
    props: {
        error: {
            type: Boolean,
        },
        admin: Boolean,
        rownum: Number
    },
    data() {
        return {
            // array that holds list of possible aws values for each country
            awsSelectValues: [],
            annotationValue: "",
            VoiceSelect: "",
            // v-model that holds country selection
            countryCode: "",
            newpolly: {}
        };
    },
    components: {
        selectchannel: SelectChannel,
    },
    computed: {
        getcountryCode() {
            return this.$store.state.messages.countryCode;
        },
        getdisplay() {
            return this.$store.state.messages.displayName;
        },
        getvoiceid() {
            return this.newpolly.awsmessage.channelid ? this.newpolly.awsmessage.channelid : null
        },
        gettransaction_hash() {
            return this.newpolly.transaction_hash;
        }
    },
    methods: {
        getawsvoices() {
            if (this.newpolly.awsmessage.voiceid !== null) {                
                let search = this.$store.getters["messages/getaws"].find(
                    (item) => item.Name === this.newpolly.awsmessage.voiceid
                );
                if (search) {
                    this.countryCode = search.LanguageCode;
                }
            } else {
                this.countryCode = "en-GB";
                this.VoiceSelect = "Amy";
            }

            var langname = this.$store.getters["messages/getaws"]
                .filter((item) => {
                    return item.LanguageCode === this.countryCode;
                })
                .map((awsvoice) => awsvoice.Name);

            return langname;
        },
        handleChange: function () {
            var key = event.target.value;
            this.awsSelectValues = [];

            this.awsSelectValues = this.$store.getters["messages/getaws"]
                .filter((item) => {
                    return item.LanguageCode === key;
                })
                .map((awsvoice) => awsvoice.Name);

            this.VoiceSelect = this.awsSelectValues[0];
            this.$emit("voiceUpdated", this.VoiceSelect);
        },

        changeVoice() {
            this.$emit("voiceUpdated", this.VoiceSelect);
        },
        sendSsml() {
            this.$store.dispatch("messages/play", {
                voiceid: this.newpolly.awsmessage.voiceid,
                ssml: this.newpolly.awsmessage.ssml,
                displaydata: this.newpolly.displayData
            });
        },
        save() {
            const ssml = this.newpolly.SSML ?
                this.newpolly.SSML :
                "<speak>" + this.newpolly.displayData + "</speak>";
            let stripval = ssml
                .split("")
                .filter(function (x) {
                    var n = x.charCodeAt(0);
                    return 31 < n;
                })
                .join("");

            if (this.newpolly.awsmessage.channelid) {   
                    let params = {
                        chanid: this.newpolly.awsmessage.channelid,
                        dbtable: this.newpolly.dbtable,
                        awsid: this.newpolly.awsmessage.awsmessageid,
                        ssml: stripval,
                        voiceid: this.newpolly.awsmessage.voiceid,
                        annotation: this.newpolly.annotation,
                        userid: '2',
                        rownum: this.newpolly.rownum,
                        installationid: this.newpolly.installationid
                    };

                    this.$store.dispatch("messages/insert", params);

                // emit scroll event handled by parent component - should this instead be handled in this components save method?  
                if (this.admin) {
                    this.$parent.$emit("selected", this.newpolly.ChanId);
                    this.$emit("close");
                } else {
                    this.$parent.$emit("selected", null);
                }
                
                // clear annotationValue textarea
                this.annotationValue = "";

            } else {
                this.error = true;
            }
        },
        annotationchange() {
            this.$emit("annotationupdate", this.annotationValue);
        },
    },
    created() {
        this.newpolly = this.$store.getters['messages/getresult'](this.rownum);
        this.VoiceSelect =this.newpolly.awsmessage.voiceid !== null ? this.newpolly.awsmessage.voiceid : "Amy",         
        this.annotationValue = this.newpolly.annotation;  
    },
    mounted() {
        $(function () {
            $('[data-toggle="popover"]').popover();
        });
    },
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->

<style scoped>
.editor {
    line-height: 1.5rem;
    padding: none;
    padding: none;
}

.butmob {
    margin-bottom: 0.5rem;
}

.form-control,
.custom-select {
    font-size: 14px;
    padding-left: 0.5rem;
}

.tagbox {
    padding-left: 0.8rem;
}

h4 {
    color: rgb(128, 128, 128);
    font-size: 1.1rem;
}

.bottomdiv {
    margin-bottom: 1rem;
}
</style>
