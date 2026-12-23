<template>
<div>
    <div class="row">
        <div class="col voicecol">
            <select class="form-control" @change="handleChange" v-model="countryCode">
                <option v-for="(selectValue, index) in getcountryCode" :value="selectValue" :key="index">{{ getdisplay[index] }}</option>
            </select>
        </div>
        <div class="col voicecol">
            <select class="custom-select" v-model="VoiceSelect" id="second-choice" @change="changeVoice()">
                <option v-for="awsSelect in getawsvoices()" :value="awsSelect" :key="awsSelect" :selected="VoiceSelect">{{ awsSelect }}
                </option>
            </select>
        </div>
        <div class="col">
            <font-awesome-icon icon="play" @click="sendSsml" id="myButton" class="fa-2x fa-play" />
        </div>
    </div>

    <div>
        <h4 class="d-flex align-items-start">
            Annotations
            <a tabindex="0" role="button" data-toggle="popover" data-trigger="focus" title="Annotations" data-content="researchers are invited to annotate blockchain messages">
                <font-awesome-icon icon="info-circle" aria-hidden="true" class="mr" /></a>
        </h4>
        <div v-if="this.newpolly.annotations.length !== 0">
            <ul class="comment-section">
                <li v-for="(item, index) in this.newpolly.annotations" :key="item.users" :class="'comment style-' + ((index % 2) + 1)">
                    <div class="info">
                        <a href="#"> {{ item.user }}</a>
                    </div>
                    <p> {{ item.annotations }} </p>
                </li>
            </ul>
        </div>
        <div class="write-new">
            <textarea placeholder="Write your comment here" name="comment" v-model="annotationValue" aria-label="annotation" @change="annotationchange"></textarea>
        </div>
        <div class="d-flex j">
            <h4 class="fchild fitem1">
                channels
                <a tabindex="1" role="button" data-toggle="popover" data-trigger="focus" title="DDBC Channels" data-content="Select a Channel from the list below to associate the saved message with a DDBC Channel">
                    <font-awesome-icon icon="info-circle" aria-hidden="true" /></a>
            </h4>
            <selectchannel :selectedUserRating="getvoiceid" :transaction_hash="gettransaction_hash" :error="error"></selectchannel>
            <button class="buttons green bottomdiv fitem3" id="saveButton" @click="save">save
            </button>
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

/* ---------------------------- Comments styling ------------------------------------------------------------- */
.comment-section {
    list-style: none;
    max-width: 800px;
    width: 100%;
    /* margin: 50px auto; */
    padding: 10px;
}

.comment {
    display: flex;
    border-radius: 3px;
    /* margin-bottom: 45px; */
    flex-wrap: wrap;
}

.comment.user-comment {
    color: #808080;
}

.comment.author-comment {
    color: #60686d;
    justify-content: flex-end;
}

/* User and time info */

.comment .info {
    width: 17%;
}

.comment.user-comment .info,
.style-1 .info {
    text-align: right;
}

.comment.author-comment .info,
.style-2 .info {
    order: 3;
}

.comment .info a {
    /* User name */
    display: block;
    text-decoration: none;
    color: #656c71;
    font-weight: bold;
    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
    padding: 10px 0 3px 0;
}

/* The comment text */

.comment p {
    line-height: 1.5;
    padding: 18px 22px;
    width: 83%;
    position: relative;
    word-wrap: break-word;
}

.comment.user-comment p,
.style-1 p {
    background-color: #f3f3f3;
}

.comment.author-comment p,
.style-2 p {
    background-color: #e2f8ff;
    order: 1;
}

.user-comment p:after,
.style-1 p:after {
    content: '';
    position: absolute;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background-color: #ffffff;
    border: 2px solid #f3f3f3;
    left: -8px;
    top: 18px;
}

.author-comment p:after,
.style-2 p:after {
    content: '';
    position: absolute;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background-color: #ffffff;
    border: 2px solid #e2f8ff;
    right: -8px;
    top: 18px;
}

/* Comment form */

.write-new textarea {
    color: #444;
    font: inherit;

    outline: 0;
    border-radius: 3px;
    border: 1px solid #cecece;
    background-color: #fefefe;
    box-shadow: 1px 2px 1px 0 rgba(0, 0, 0, 0.06);
    overflow: auto;

    width: 100%;
    min-height: 80px;
    padding: 15px 20px;
}

.write-new img {
    border-radius: 50%;
    margin-top: 15px;
}

.write-new button {
    float: right;
    background-color: #87bae1;
    box-shadow: 1px 2px 1px 0 rgba(0, 0, 0, 0.12);
    border-radius: 2px;
    border: 0;
    color: #ffffff;
    font-weight: bold;
    cursor: pointer;

    padding: 10px 25px;
    margin-top: 18px;
}

.voicecol {
    flex-grow: 4;
    /* margin-top:.4em; */
}

.fa-play {
    margin-top: 3px;
}

.fa-play:hover {
    color: green;
}

.fitem3 {
    flex-grow: 1;
}
.fchild {
    margin-right: 1rem;
}
</style>
