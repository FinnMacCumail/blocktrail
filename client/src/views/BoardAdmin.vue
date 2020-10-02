<template>
<div class="container">
    <Navigation></Navigation>
    <getusers></getusers>
    <registerModal></registerModal>
    <div class="alert alert-dark profile-card">
        <div class="row gridbor">
            <div class="col-sm-8">
                <h2 style="font-size: 2rem;" class="rowtop text-left">
                    {{ settitle() }}
                </h2>
            </div>
            <div class="col-sm-4">
                <v-select label="TagName" @input="setActiveChannel" :options="channels" :value="$store.state.admin.activeChannel"></v-select>
            </div>
        </div>

        <div class="row">
            <div class="col-sm-12">
                <table class="table table-hover">
                    <thead class="thead-dark">
                        <tr>
                            <th scope="col">SSML</th>
                            <th scope="col">VoiceID</th>
                            <th scope="col">Play</th>
                            <th scope="col">Edit</th>
                            <th scope="col">Delete</th>
                        </tr>
                    </thead>
                    <tbody id="showres">
                        <tr v-for="vals in results" v-bind:key="vals.MID">
                            <td v-html="vals.SSML">{{ vals.SSML }}</td>
                            <td>{{ vals.VoiceId }}</td>
                            <td>
                                <button class="buttons red pull-right" @click="sendSsml(vals)">
                                    PLAY
                                </button>
                            </td>
                            <td style="display:none;">{{ vals.MID }}</td>
                            <td class="contact-list">
                                <router-link tag="div" class="item" :to="`/admin/${vals.MID}`">
                                    <font-awesome-icon icon="edit" aria-hidden="true" />
                                </router-link>
                            </td>
                            <td>
                                <deletemodal :mid="vals.MID"></deletemodal>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
    <div v-if="showModal" class="modal-route">
        <div class="modal-content">
            <router-view @selected="handleSelected($event)" @changechannel="changechannel"></router-view>
        </div>
    </div>
</div>
</template>

<script>
import Navigation from "@/views/Navigation";
import deletemodal from "@/components/DeleteModal"

import getUsers from "@/components/GetUsers"
import registerModal from "@/components/RegisterModal"

import "vue-select/dist/vue-select.css";

export default {
    name: "Admin",
    watch: {
        $route: {
            immediate: true,
            handler: function (newVal) {
                this.showModal = newVal.meta && newVal.meta.showModal;
            }
        }
    },
    data() {
        return {
            showModal: false,
            currentuser: this.$store.state.auth.user,
            // need to track channel change
            changechan: 0
        };
    },
    beforeMount() {
        if (this.currentuser === null) {
            this.$router.push("/profile");
        } else if (!this.currentuser.roles.includes("ROLE_ADMIN")) {
            this.$router.push("/profile");
        }
        this.$store.dispatch("admin/getmessages", "1");
        this.$store.dispatch("admin/getusers");
    },
    components: {
        Navigation: Navigation,
        deletemodal: deletemodal,
        getusers: getUsers,
        registerModal: registerModal
    },
    computed: {
        results() {
            return this.$store.state.admin.results;
        },
        channels() {
            return this.$store.state.admin.channels;
        }
    },
    methods: {
        setActiveChannel(val) {
            this.$store.commit('admin/setActiveChannel', val)
            this.$store.dispatch("admin/getmessages", val.TagGroupID);
        },
        sendSsml(result) {
            this.$store.dispatch("messages/PLAY", result);
        },
        handleSelected(transaction_hash) {
            // handle the save event emitted, get the new set of mesasges and refresh by calling path route
            this.$store.dispatch("admin/getmessages", this.changechan);
            this.$router.push("/admin")
        },
        changechannel(val) {
            // handle the changechannel event from Polly ratingUpdated emit  and set data changechan property
            this.changechan = val
        },
        settitle() {
            return this.$store.state.admin.title
        }
    },
    created() {
        try {
            this.$store.dispatch('messages/GETVOICES')
            this.$store.dispatch("admin/Getchannels");
        } catch (err) {
            this.error = err
        }
    }
};
</script>

<style scoped>
.profile-card {
    background-color: #f7f7f7;
}

.profile-card ul {
    list-style: none;
}

.gridbor {
    padding-bottom: 0.75rem;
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

.modal-route {
    width: 100%;
    height: 100%;
    position: fixed;
    top: 0;
    left: 0;
    background: rgba($color: #000000, $alpha: 0.5);

    .modal-content {
        width: 50%;
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
    }
}
</style>
