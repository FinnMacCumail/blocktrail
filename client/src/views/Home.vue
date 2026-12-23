<template>
<div class="container bcontainer">
    <Details></Details>
    <Results v-on="$listeners"></Results>
</div>
</template>

<script>
import { messages } from "@/store/messages.module.js";
import Details from "@/components/Details.vue";
import Results from "@/components/Results.vue";

export default {
    name: "home",
    components: {
        Details,
        Results,
    },
    beforeCreate() {
        this.$store.registerModule("messages", messages);
    },
    created() {
        try {
            this.$store.dispatch("messages/GETVOICES");
        } catch (err) {
            this.error = err;
        }
        try {
            this.$store.dispatch("messages/getchannels");
        } catch (err) {
            this.error = err;
        }
    },
    beforeMount() {
        this.$store.dispatch("messages/search");
    },
    mounted() {
        window.onscroll = () => {
            const bottomOfWindow =
                document.documentElement.scrollTop + window.innerHeight ===
                document.documentElement.offsetHeight;

            if (bottomOfWindow) {
                this.$store.commit("messages/increment");
                if (this.$store.state.messages.searchSpa == 0) {
                    this.$store.dispatch("messages/search");
                } else {                    
                    const installationid = this.$store.getters["messages/getinstallationid"];
                    this.$store.dispatch("messages/chanSearch",installationid);
                }
            }
        };
    },
    beforeDestroy() {
        this.$store.unregisterModule("messages");
    },
};
</script>

<style>
.card-header {
    padding: 0px;
}

.data {
    margin-left: -15px;
    margin-right: -15px;
    margin-top: -14px;
}

.card-header {
    padding-left: 12px;
    padding-right: 12px;
    padding-top: 10px;
}
</style>
