<template>
<div class="contact-info">
    <div class="alert">
        <router-link to="/admin" class="clearfix">
            <font-awesome-icon icon="window-close" aria-hidden="true" class="faicon float-right" />
        </router-link>

        <p>{{ result.utf8_data }}</p>

        <Polly v-bind:Polly="result" v-on:ratingUpdated="changeDisplayedRating" v-on:voiceUpdated="changeVoiceId" v-on:playmessage="play" :error="error" v-on:annotationupdate="annotationchange($event)"></Polly>
    </div>
</div>
</template>

<script>
import Polly from "@/components/Polly.vue";
export default {
    props: ["Mid"],
    data() {
        return {
            result: "",
            error: false,
        };
    },
    created() {
        this.result = this.$store.state.admin.results.find(
            (x) => x.MID == this.Mid
        );
    },
    components: {
        Polly,
    },
    methods: {
        play(result) {
            this.$store.dispatch("messages/PLAY", result);
        },
        sendresult() {
            if (this.result.TagName) {
                let params = {
                    Tags: this.result.TagName,
                    Db: this.result.db,
                    Id: this.result.id,
                    Ssml: this.result.SSML ? this.result.SSML : this.result.displayData,
                    VoiceId: this.result.VoiceId,
                    Mid: this.result.MID,
                    Annotation: this.result.annotation,
                    Channelchange: this.channelchange,
                };

                this.$store.dispatch("messages/SAVE", params);

                this.$emit("selected", null);
            } else {
                this.error = true;
            }
        },
        changeDisplayedRating(val) {
            this.result.ChanId = val;
            // emit event from select channel change emit 'ratingUpdated' to BoardAdmin parent
            this.$emit("changechannel", val)
            this.error = false;
        },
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

            this.$emit("selected", this.resultdata.transaction_hash);
        }
    },
};
</script>

<style scoped>
.faicon {
    font-size: 3em;
    color: #343a40;
}

.rl {
    margin-top: .5rem;
}
</style>
