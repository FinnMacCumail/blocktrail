<template>
<div>
    <transition name="modal">
        <div class="modal-mask" @click="handleClick()" v-if="isOpen">
            <div class="modal-container" @click.stop>
                <div class="alert">
                    <span @click="handleClick()" class="faicon">
                        <font-awesome-icon icon="window-close" aria-hidden="true" size="3x" class="float-right" /></span>
                    <p>{{ result.utf8_data }}</p>
                    <Polly v-bind:Polly="result" v-on:ratingUpdated="changeDisplayedRating" v-on:voiceUpdated="changeVoiceId" v-on:playmessage="play" :error="error" :admin=true v-on:annotationupdate="annotationchange($event)" @close="closevue()"></Polly>
                </div>
            </div>
        </div>
    </transition>

    <font-awesome-icon icon="edit" aria-hidden="true" @click="toTop()" />

</div>
</template>

<script>
import Polly from "@/components/Polly.vue";
export default {
    name: "EditInstChanMessages",
    props: ["mid"],
    data() {
        return {
            result: "",
            error: false,
            isOpen: false,
        };
    },
    created() {
        this.result = this.$store.state.admin.results.find(
            (x) => x.MID == this.mid
        );
    },
    components: {
        Polly,
    },
    methods: {
        play(result) {
            this.$store.dispatch("messages/PLAY", result);
        },
        // sendresult() {
        //     if (this.result.TagName) {
        //         let params = {
        //             Tags: this.result.TagName,
        //             Db: this.result.db,
        //             Id: this.result.id,
        //             Ssml: this.result.SSML ? this.result.SSML : this.result.displayData,
        //             VoiceId: this.result.VoiceId,
        //             Mid: this.result.MID,
        //             Annotation: this.result.annotation,
        //             Channelchange: this.channelchange,
        //         };

        //         this.$store.dispatch("messages/SAVE", params);

        //         this.$emit("selected", null);
        //     } else {
        //         this.error = true;
        //     }
        // },
        changeDisplayedRating(val) {
            this.result.ChanId = val;
            // emit event from select channel change emit 'ratingUpdated' to BoardAdmin parent
            this.$emit("changechannel", val);
            this.error = false;
        },
        changeVoiceId(val) {
            this.result.VoiceId = val;
        },
        annotationchange(val) {
            this.result.annotation = val;
        },
        handleClick() {
            this.isOpen = false;
            this.$scrollTo('#' + 'r' + this.mid, 500, {
                container: 'body'
            });
        },
        toTop() {
            this.$scrollTo('#gb', 500, {
                container: 'body'
            });
            this.isOpen = true;
        },
        closevue() {
            this.isOpen = false;
            this.$scrollTo('#gb', 500, {
                container: 'body'
            });
        }
    },
    mounted() {
        document.addEventListener("keydown", (e) => {
            if (this.isOpen && e.keyCode == 27) {
                this.handleClick();
            }
        });
    }
};
</script>

<style scoped>
.faicon {
    width: 3em;
    height: 3em;
    color: #343a40;
    cursor: pointer;
}

.rl {
    margin-top: 0.5rem;
}

.modal-mask {
    position: fixed;
    z-index: 9998;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(255, 255, 255, 0.7);
    transition: opacity .3s ease;
}

.modal-container {

    width: 300px;
    margin: 40px auto 0;
    padding: 20px 30px;
    background-color: #fff;
    border-radius: 2px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, .33);
    transition: all .3s ease;
    font-family: Helvetica, Arial, sans-serif;
    width: 50%;
    top: 0;
    left: 0;
}

/*
 * The following styles are auto-applied to elements with
 * transition="modal" when their visibility is toggled
 * by Vue.js.
 *
 * You can easily play with the modal transition by editing
 * these styles.
 */

.modal-enter {
    opacity: 0;
}

.modal-leave-active {
    opacity: 0;
}

.modal-enter .modal-container,
.modal-leave-active .modal-container {
    -webkit-transform: scale(1.1);
    transform: scale(1.1);
}
</style>

<style lang="scss" scoped>
.contact-list {
    .item {
        &:not(:last-child) {
            margin-bottom: 8px;
        }

        padding: 16px;
        border-radius: 4px;
        border: solid 1px #efefef;
    }
}
</style>
