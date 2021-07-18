<template>
<div class="results">
    <div class="card">
        <div class="card-body">
                <div class="card-header d-flex justify-content-between">
                <p @click="handleClick">
                    {{ this.textDisplay }}
                    </p>
                </div>
            <div :class="[iAmSelected ? 'd-flex justify-content-between mb1' : 'd-flex justify-content-end']">
                <div v-show="iAmSelected" class="mt-1">
                    <font-awesome-icon icon="database" aria-hidden="true" />
                    <span @click="transactionShow = !transactionShow" class="vtr">
                        view transaction data</span>
                    <span class="mr"><a tabindex="0" role="button" data-toggle="popover" data-trigger="focus" title="Transaction Data" data-content="Blockchain info pertaining to message transaction">
                            <font-awesome-icon icon="info-circle" aria-hidden="true" /></a></span>
            </div>

                <div v-if="newresult.awsmessage.awsmessageid" class="mt-1 ddbclink">
                    <span @click="callSwap" class="sh"> {{ presentchannelname }}</span>
                    <span class="mr"><a tabindex="0" role="button" data-toggle="popover" data-trigger="focus" title="DDBC Channels" data-content="Messages can be saved to one of several DDBC channels">
                            <font-awesome-icon icon="info-circle" aria-hidden="true" /></a></span>                          
                </div>
            </div>
            <transition name="slider" @enter="enter" @after-enter="afterEnter" @leave="leave">
                <div v-show="iAmSelected" class="show1">
                    <div class="ddbclink2">
                            <transition name="expand" @enter="enter" @after-enter="afterEnter" @leave="leave">
                                <div v-if="transactionShow">
                                <div class="alert alert-dark showtrans">
                                    <p>{{ messagetable }}                                    
                                    </p>
                                    <p>Block Hash: {{ this.newresult.block_hash }}</p>
                                    <p>Block Height: {{ this.newresult.block_height }}</p>
                                    <p>Block Timestamp: {{ this.newresult.block_timestamp }}</p>
                                        <p>
                                            Transaction Hash:
                                            <a :href="blockchaininfo">
                                            {{ this.newresult.transaction_hash }}
                                            </a>
                                        </p>
                                    <p>Data Hash: {{ this.newresult.data_hash }}</p>
                                    </div>
                                </div>
                            </transition>
                        </div>
                    <!-- <Polly v-bind:Polly="result" v-on:ratingUpdated="changeDisplayedRating" v-on:voiceUpdated="changeVoiceId" v-on:playmessage="play" :error="error" :admin=false v-on:annotationupdate="annotationchange($event)"></Polly> -->
                    <Polly :rownum="this.rownum" v-on:voiceUpdated="changeVoiceId" v-on:playmessage="play" :error="error" :admin=false v-on:annotationupdate="annotationchange($event)"></Polly>
                </div>
            </transition>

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
        rownum: Number
    },
    data() {
        return {
            result: {
                ...this.resultdata
            },
            error: false,
            transactionShow: false,
            textDisplay: "",
            newresult: {}
        };
    },
    components: {
        Polly,
    },
    computed: {
        iAmSelected() {
            return this.isSelected === this.newresult.transaction_hash;
        },
        presentchannelname() {
            return this.newresult.awsmessage.channelname;
        },
        viewTransaction() {
            return this.transactionShow;
        },
        blockchaininfo() {
            return "https://blockchain.info/tx/" + this.newresult.transaction_hash;
        },
        messagetable() {
            let getval = "";
            switch (this.newresult.dbtable) {
                case 1:
                    getval = "Address Message"
                    break;
                case 2:
                    getval = "Coinbase Message"
                    break;
                default:
                    getval = "Op Return Messaage"
            }
            return getval;
        }
    },
    methods: {
        play(result) {
            this.$store.dispatch("messages/play", {
                voiceid: newresult.awsmessage.voiceid,
                ssml: newresult.awsmessage.ssml,
                displaydata: newresult.displayData
            });
        },
        // handles ratingUpdated event emit on channel change and assigns new ChanId to result
        changeDisplayedRating(val) {
            this.result.ChanId = val;
            this.error = false;
        },
        // handles voiceUpdated event and assigns aws voice to result
        changeVoiceId(val) {
            this.newresult.awsmessage.voiceid = val;
        },
        annotationchange(val) {
            this.newresult.annotation = val;
        },
        handleClick() {
            if (this.newresult.awsmessage.voiceid === null) {
                this.newresult.awsmessage.voiceid = "Amy";
            }
            // check prop  - if closing isSelected is null call gettestDisplay
            this.isSelected !== null ? this.gettextDisplay() : this.textDisplay = this.newresult.displayData;
            this.$emit("selected", this.newresult.transaction_hash);

        },
        callSwap() {
            const installationid = this.$store.getters["messages/getinstallationid"];
            this.$store.commit("messages/clearsearch", this.newresult.awsmessage.channelid);                        
            this.$store.dispatch("messages/chanSearch", installationid);
        },
        gettextDisplay() {
            this.textDisplay = this.newresult.displayData.length < 91 ?
                this.newresult.displayData :
                this.newresult.displayData.slice(0, 89) + "...";
        },
        enter(element) {
            const width = getComputedStyle(element).width;

            element.style.width = width;
            element.style.position = 'absolute';
            element.style.visibility = 'hidden';
            element.style.height = 'auto';

            const height = getComputedStyle(element).height;

            element.style.width = null;
            element.style.position = null;
            element.style.visibility = null;
            element.style.height = 0;

            // Force repaint to make sure the
            // animation is triggered correctly.
            getComputedStyle(element).height;

            // Trigger the animation.
            // We use `requestAnimationFrame` because we need
            // to make sure the browser has finished
            // painting after setting the `height`
            // to `0` in the line above.
            requestAnimationFrame(() => {
                element.style.height = height;
            });
        },
        afterEnter(element) {
            element.style.height = 'auto';
        },
        leave(element) {
            const height = getComputedStyle(element).height;

            element.style.height = height;

            // Force repaint to make sure the
            // animation is triggered correctly.
            getComputedStyle(element).height;

            requestAnimationFrame(() => {
                element.style.height = 0;
            });
        },
    },
    mounted: function () {
        $(function () {
            $('[data-toggle="popover"]').popover({ container: 'body' });
        });
    },
    created: function () {
        this.newresult = this.$store.getters['messages/getresult'](this.rownum);
        this.gettextDisplay();
    }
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

.result-info>span {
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

.expand-enter-active,
.expand-leave-active,
.slider-enter-active,
.slider-leave-active {
    transition: all 1s ease-in-out;
    overflow: hidden;
}

.expand-enter,
.expand-leave-to,
.slider-enter,
.slider-leave-to,
    {
    height: 0;
    opacity: 0;
}

* {
    will-change: height;
    transform: translateZ(0);
    backface-visibility: hidden;
    perspective: 1000px;
}
</style>
