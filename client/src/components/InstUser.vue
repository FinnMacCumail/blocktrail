<template>
<div class="container">
    <Navigation></Navigation>
    <div>
        <header>
            <h3>
                <strong><a href="/admin">{{ getUsername }}</a></strong>
            </h3>
        </header>
    </div>

    <div class="row">
        <div class="col">
            <div class="dropdown">
                <button class="btn btn-secondary dropdown-toggle" type="button" id="dropdownMenuButton" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                    Select Installation
                </button>
                <div class="dropdown-menu" aria-labelledby="dropdownMenuButton">
                    <div v-for="ins in getInstallations" v-bind:key="ins.id" class="dropdown-item is" :class="{ 'active':checkIsActive(ins.id) }">
                        <div @click="changeInstallation(ins.id)">{{ ins.name }}</div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <div class="row" style="margin-top:5rem;">
        <div class="col">
            {{ getInstName }}
        </div>
        <div class="col">
            Is Active
            <label class="switch">
                <input type="checkbox" :name="getInstId" :value="getInstIsActive" :checked="getInstIsActive" @change="onChange({ id: getInstId, isActive: getInstIsActive })" />
                <span class="slider round"></span>
            </label>
        </div>
        <div class="col">
            Edit Installations
            <label class="switch">
                <input type="checkbox" name="sc" :checked="showInstallations" :value="showInstallations" @change="showInstallations = !showInstallations" />
                <span class="slider square"></span>
            </label>
        </div>
        <div class="col" v-if="showChannels">
            Edit Installation Channels
            <label class="switch">
                <input type="checkbox" name="ic" :checked="showInstChannels" :value="showInstChannels" @change="showInstChannels = !showInstChannels" />
                <span class="slider square"></span>
            </label>
        </div>
        <div v-else class="col" >No Channels</div>
    </div>
    <transition name="slider" @enter="enter" @after-enter="afterEnter" @leave="leave">
        <div class="row" v-show="showInstallations">
            <div class="col">
                <EditInstallations></EditInstallations>
            </div>
        </div>
    </transition>
    <div v-if="showChannels">
        <transition name="expand" @enter="enter" @after-enter="afterEnter" @leave="leave">
            <EditInstChannels v-show="showInstChannels"></EditInstChannels>
        </transition>
    </div>
</div>
</template>

<script>
import Navigation from "@/views/Navigation";
//import EditChannels from "@/components/EditChannels";
import EditInstallations from "@/components/EditInstallations";
import deletemodal from "@/components/DeleteModal";
import EditInstChannels from "@/components/EditInstChannels";

import "vue-select/dist/vue-select.css";

export default {
    name: "InstUser",
    data() {
        return {
            currentuser: this.$store.state.auth.user,
            showInstallations: false,
            showInstChannels: false,
        };
    },
    computed: {
        getInstallations() {
            //return this.userInst.installations;
            return this.$store.state.installations.allInstallations.map((item) => {
                return {
                    id: item.id,
                    isActive: item.isActive,
                    name: item.name
                }
            });
        },
        getUsername() {
            return this.$store.state.installations.userName;
        },
        showChannels() {
            return this.$store.state.installations.showChannels;
        },
        getInstName() {
            return this.$store.state.installations.instName;
        },
        getInstIsActive() {
            return this.$store.state.installations.isActive;
        },
        getInstId() {
            return this.$store.state.installations.instId;
        },
    },
    components: {
        Navigation: Navigation,
        //Editchannels: EditChannels,
        EditInstallations: EditInstallations,
        deletemodal: deletemodal,
        EditInstChannels: EditInstChannels,
    },
    methods: {
        onChange(value) {
            this.$store.dispatch("installations/updateins", {
                id: value.id,
                isActive: !value.isActive,
            });
        },
        changeInstallation(id) {
            this.showInstallations = false;
            this.showInstChannels = false;
            this.$store.commit("installations/changeInstallation", id);
            const {
                TagName,
                TagGroupID,
            } = this.$store.state.installations.allInstallations.find(
                (item) => item.id === id
            ).instChannels[0];

            this.$store.commit("admin/setActiveChannel", {
                TagName,
                TagGroupID,
            });
        },
        checkIsActive(id) {
            return this.$store.state.installations.instId === id ? true : false;
        },
        enter(element) {
            const width = getComputedStyle(element).width;

            element.style.width = width;
            element.style.position = "absolute";
            element.style.visibility = "hidden";
            element.style.height = "auto";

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
            element.style.height = "auto";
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
    beforeMount: async function () {
        //const name = this.$route.params.user;
        const id = this.$route.params.id;
        await this.$store.dispatch("admin/Getchannels");
        await this.$store.dispatch("installations/GetInstChannels", id);
        await this.$store.dispatch("messages/GETVOICES");
    },
};
</script>

<style scoped>
.profile-card {
    background-color: #f7f7f7;
}

.profile-card ul {
    list-style: none;
}

/* The switch - the box around the slider */
.switch {
    position: relative;
    display: inline-block;
    width: 60px;
    height: 34px;
}

/* Hide default HTML checkbox */
.switch input {
    opacity: 0;
    width: 0;
    height: 0;
}

/* The slider */
.slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #ccc;
    -webkit-transition: 0.4s;
    transition: 0.4s;
}

.slider:before {
    position: absolute;
    content: "";
    height: 26px;
    width: 26px;
    left: 4px;
    bottom: 4px;
    background-color: white;
    -webkit-transition: 0.4s;
    transition: 0.4s;
}

input:checked+.slider {
    background-color: #2196f3;
}

input:focus+.slider {
    box-shadow: 0 0 1px #2196f3;
}

input:checked+.slider:before {
    -webkit-transform: translateX(26px);
    -ms-transform: translateX(26px);
    transform: translateX(26px);
}

/* Rounded sliders */
.slider.round {
    border-radius: 34px;
}

.slider.round:before {
    border-radius: 50%;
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
.slider-leave-to {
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
