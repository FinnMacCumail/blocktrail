<template>
<div class="row gridbor" id="gb">
    <div class="col-sm-8">
        <h2 style="font-size: 2rem;" class="rowtop text-left">
            {{ settitle() }}
        </h2>
    </div>
    <div class="col-sm-4">
        <v-select label="TagName" @input="setActiveChannel" :options="channels" :value="$store.state.admin.title"></v-select>
    </div>

    <div class="col-sm-12">
        <table class="table table-hover">
            <thead class="thead-light">
                <tr>
                    <th scope="col">SSML</th>
                    <th scope="col">VoiceID</th>
                    <th scope="col">Play</th>
                    <th scope="col">Edit</th>
                    <th scope="col">Delete</th>
                </tr>
            </thead>
            <tbody id="showres">
                <tr v-for="vals in results" v-bind:key="vals.MID" :id="'r' + vals.MID">
                    <td v-html="vals.SSML">{{ vals.SSML }}</td>
                    <td>{{ vals.VoiceId }}</td>
                    <td>
                        <button class="buttons red pull-right" @click="sendSsml(vals)">
                            PLAY
                        </button>
                    </td>
                    <td style="display:none;">{{ vals.MID }}</td>
                    <td class="contact-list">
                        <editinstchanmessages :mid="vals.MID" @selected="handleSelected($event)"></editinstchanmessages>
                    </td>
                    <td>
                        <deletemodal :mid="vals.MID"></deletemodal>
                    </td>
                </tr>
            </tbody>
        </table>

    </div>
</div>
</template>

<script>
import deletemodal from "@/components/DeleteModal";
import EditInstChanMessages from "@/components/EditInstChanMessages";

export default {
    name: "EditInstChannels",
    components: {
        deletemodal: deletemodal,
        editinstchanmessages: EditInstChanMessages
    },
    data() {
        return {
            showModal: false,
            currentuser: this.$store.state.auth.user,
            // show channels - default false
            showChannels: false,
        };
    },
    computed: {
        // computed channel functions
        results() {
            return this.$store.state.admin.results;
        },
        channels() {
            return this.$store.state.installations.allInstallations.find(item =>
                    item.id === this.$store.state.installations.instId)
                .instChannels.map((item) => {
                    return {
                        TagGroupID: item.TagGroupID,
                        TagName: item.TagName.replace("-", " ").replace(/\b\w/g, function (c) {
                            return c.toUpperCase();
                        })
                    };
                });
        }
    },
    methods: {
        // select channel method
        setActiveChannel(val) {
            this.$store.commit("admin/setActiveChannel", val);
            this.$store.dispatch("admin/getmessages", val.TagGroupID);
        },
        sendSsml(result) {
            this.$store.dispatch("messages/PLAY", result);
        },
        handleSelected(chanid) {     


            console.log("chanid: " + chanid);

            this.$store.dispatch("admin/getmessages", chanid);
            this.$router.push("/admin/installations/" + chanid);

            // if (this.$route.params.id !== chanid) {
            //     this.$store.dispatch("admin/getmessages", chanid);
            //     console.log(this.$route)
            //     this.$router.push("/admin/installations/" + chanid);
            // }
        },
        changechannel(val) {
            // handle the changechannel event from Polly ratingUpdated emit  and set data changechan property
            this.changechan = val;
        },
        settitle() {
            return this.$store.state.admin.title;
        }
    },
    beforeMount() {
        if (this.currentuser === null) {
            this.$router.push("/profile");
        } else if (!this.currentuser.roles.includes("ROLE_ADMIN")) {
            this.$router.push("/profile");
        }

        const {
            TagName,
            TagGroupID
        } = this.$store.state.installations.allInstallations[0].instChannels[0];
        this.$store.dispatch("admin/getmessages", TagGroupID);

        this.$store.commit("admin/setActiveChannel", {
            TagName,
            TagGroupID
        });
    }
};
</script>

<style>
</style>
