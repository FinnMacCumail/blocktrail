<template>
<div class="results">
    <div class="card">
        <div class="card-body">
            <div class="data">
                <div class="card-header d-flex justify-content-between">
                    <p @click="handleClick" :class="[getclass ? 'resetsize' : '']">
                        {{ result.displayData }}
                    </p>
                    <span v-if="result.MID">
                        <font-awesome-icon icon="volume-up" v-on:click="play(result)" class="fa-lg vol" />
                    </span>
                </div>
            </div>
            <div class="result-info d-flex">
                <span v-if="result.tags" class="mr-auto">
                    <font-awesome-icon icon="tags" aria-hidden="true" />
                    {{ removeTagcommas }}
                    <a tabindex="0" role="button" data-toggle="popover" data-trigger="focus" title="DDBC Tags" data-content="Messages that have been 'tagged' by Blockchain researchers ">
                        <font-awesome-icon icon="info-circle" aria-hidden="true" />
                    </a>
                </span>
                <span v-if="result.ChanId" class="ml-auto ddbclink">
                    <span @click="callSwap" class="sh"> {{ presentchannelname }}</span>
                    <span class="mr"><a tabindex="0" role="button" data-toggle="popover" data-trigger="focus" title="DDBC Channels" data-content="Messages can be saved to one of several DDBC channels">
                            <font-awesome-icon icon="info-circle" aria-hidden="true" /> </a></span>
                </span>
            </div>
            <transition name="slider" @enter="enter" @after-enter="afterEnter" @leave="leave">
                <div v-show="iAmSelected">
                    <div class="result-info">
                        <div class="mr-auto ddbclink2">
                            <font-awesome-icon icon="database" aria-hidden="true" />
                            <span @click="transactionShow = !transactionShow" class="sh">
                                view transaction data</span>
                            <span class="mr"><a tabindex="0" role="button" data-toggle="popover" data-trigger="focus" title="Transaction Data" data-content="Blockchain info pertaining to message transaction">
                                    <font-awesome-icon icon="info-circle" aria-hidden="true" /></a></span>
                            <transition name="expand" @enter="enter" @after-enter="afterEnter" @leave="leave">
                                <div v-if="transactionShow">
                                    <div class="alert alert-dark">
                                        <p>Block Hash: {{ this.result.block_hash }}</p>
                                        <p>Block Height: {{ this.result.block_height }}</p>
                                        <p>Block Timestamp: {{ this.result.block_timestamp }}</p>
                                        <p>
                                            Transaction Hash:
                                            <a :href="blockchaininfo">
                                                {{ this.result.transaction_hash }}
                                            </a>
                                        </p>
                                        <p>Data Hash: {{ this.result.data_hash }}</p>
                                    </div>
                                </div>
                            </transition>
                        </div>
                    </div>
                    <Polly v-bind:Polly="result" v-on:ratingUpdated="changeDisplayedRating" v-on:voiceUpdated="changeVoiceId" v-on:playmessage="play" :error="error" :admin=false v-on:annotationupdate="annotationchange($event)"></Polly>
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
    },
    data() {
        return {
            result: {
                ...this.resultdata
            },
            error: false,
            transactionShow: false,
            // bool to check for expanded elipse
            expanded: false,
        };
    },
    components: {
        Polly,
    },
    computed: {
        iAmSelected() {
            return this.isSelected === this.resultdata.transaction_hash;
        },
        presentchannelname() {
            return this.result.ChanId ?
                this.$store.state.messages.channels.find(
                    (a) => a.TagGroupID === this.result.ChanId
                ).TagName :
                "";
        },
        removeTagcommas() {
            return this.result.tags.replace(/^,|,$/g, "");
        },
        viewTransaction() {
            return this.transactionShow;
        },
        blockchaininfo() {
            return "https://blockchain.info/tx/" + this.result.transaction_hash;
        },
        // computes if message is expanded for elipse check...
        getclass() {
            return this.expanded;
        },
    },
    methods: {
        play(result) {
            this.$store.dispatch("messages/PLAY", result);
        },
        // handles ratingUpdated event emit on channel change and assigns new ChanId to result
        changeDisplayedRating(val) {
            this.result.ChanId = val;
            this.error = false;
        },
        // handles voiceUpdated event and assigns aws voice to result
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
            // reassigns expanded bool for message elipse check...
            this.expanded = !this.expanded;
            // emit transaction hash to be selected in results
            this.$emit("selected", this.resultdata.transaction_hash);
        },
        callSwap() {
            this.$store.commit("messages/clearsearch", this.result.ChanId);
            this.$store.dispatch("messages/chanSearch");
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
            $('[data-toggle="popover"]').popover();
        });
    },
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
