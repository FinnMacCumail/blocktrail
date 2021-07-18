<template>
<div class="container">
    <div class="row">
        <div class="col-12 mb-2">
            <Navigation></Navigation>
        </div>
    </div>
    <div class="row">
        <div class="col-12 mt-2 mb-4">
            <h3 class="float-right">
                <strong><a href="/admin">Back to admin</a></strong>
            </h3>
        </div>
    </div>

    <div class="row mt-2 switches">
        <div>
            <div class="dropdown">
                <select>
                    <option v-for="ins in getInstallations" v-bind:key="ins.id" class="dropdown-item" @click="changeInstallation(ins.id)" :class="{ 'active':checkIsActive(ins.id) }">
                        {{ ins.name }}
                    </option>
                </select>
                <div class="select-icon">
                    <svg focusable="false" viewBox="0 0 104 128" width="25" height="35" class="icon">
                        <path d="m2e1 95a9 9 0 0 1 -9 9 9 9 0 0 1 -9 -9 9 9 0 0 1 9 -9 9 9 0 0 1 9 9zm0-3e1a9 9 0 0 1 -9 9 9 9 0 0 1 -9 -9 9 9 0 0 1 9 -9 9 9 0 0 1 9 9zm0-3e1a9 9 0 0 1 -9 9 9 9 0 0 1 -9 -9 9 9 0 0 1 9 -9 9 9 0 0 1 9 9zm14 55h68v1e1h-68zm0-3e1h68v1e1h-68zm0-3e1h68v1e1h-68z"></path>
                    </svg>
                </div>
            </div>

        </div>

        <div>
            Is Active
            <label class="switch">
                <input type="checkbox" :name="getInstId" :value="getInstIsActive" :checked="getInstIsActive" @change="onChange({ id: getInstId, isActive: getInstIsActive })" />
                <span class="slider round"></span>
            </label>
        </div>
        <div>
            Edit Installations
            <label class="switch">
                <input type="checkbox" name="sc" :checked="showInstallations" :value="showInstallations" @change="showInstallations = !showInstallations" />
                <span class="slider square"></span>
            </label>
        </div>
        <div v-if="showChannels">
            Edit Installation Channels
            <label class="switch">
                <input type="checkbox" name="ic" :checked="showInstChannels" :value="showInstChannels" @change="showInstChannels = !showInstChannels" />
                <span class="slider square"></span>
            </label>
        </div>
        <div v-else>No Active Channels</div>
    </div>
    <div class="row">
        <transition name="slider" @enter="enter" @after-enter="afterEnter" @leave="leave">
            <div v-show="showInstallations">
                <EditInstallations></EditInstallations>
            </div>
        </transition>
    </div>

    <div class="row">
        <div v-if="showChannels" class="mt-5">
            <transition name="expand" @enter="enter" @after-enter="afterEnter" @leave="leave">
                <EditInstChannels v-show="showInstChannels"></EditInstChannels>
            </transition>
        </div>
    </div>
</div>
</template>

<script>
import { installations } from '@/store/admin/installations.module';
import { admin } from '@/store/admin/admin.module';
import {messages} from '@/store/messages.module.js';
import Navigation from "@/views/Navigation";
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
            showInstChannels: true,
        };
    },
    computed: {
        getInstallations() {
            return this.$store.state.installations.allInstallations.map((item) => {
                return {
                    id: item.id,
                    isActive: item.isActive,
                    name: item.name
                }
            });
        },
        showChannels() {
            return this.$store.state.installations.showChannels;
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
        EditInstallations: EditInstallations,
        deletemodal: deletemodal,
        EditInstChannels: EditInstChannels,
    },
    beforeCreate() {        
       this.$store.registerModule('installations', installations);
       this.$store.registerModule('admin', admin);
       this.$store.registerModule('messages', messages);
    },
    methods: {
        onChange(value) {
            this.$store.dispatch("installations/updateins", {
                id: value.id,
                isActive: !value.isActive,
            });
        },
        changeInstallation(id) {
            this.$store.commit("installations/changeInstallation", id);
            // check if any any channels are associated with installation
            if (this.$store.state.installations.showChannels) {
                const {
                    TagName,
                    TagGroupID
                } = this.$store.state.installations.allInstallations.find(
                    (item) => item.id === id
                ).instChannels[0];

                this.showInstallations = false;
                this.showInstChannels = true;

                this.$store.commit("admin/setActiveChannel", {
                    TagName,
                    TagGroupID,
                });
            } else {
                this.showInstChannels = false;
            }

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
        const id = this.$route.params.id;
        await this.$store.dispatch("admin/Getchannels");
        await this.$store.dispatch("installations/GetInstChannels", id);
        await this.$store.dispatch("messages/GETVOICES");
        // add grey bg color
        document.body.classList.add('bg-ad');
    },
    beforeDestroy() {
        this.$store.unregisterModule('installations');
        this.$store.unregisterModule('admin');
        this.$store.unregisterModule('messages');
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

.dd {
    width: 100%;
    z-index: 999;
}

select {
    width: 100%;
    height: 50px;
    font-size: 100%;
    font-weight: bold;
    cursor: pointer;
    border-radius: 0;
    /* background-color: #2196f3; */
    border: none;
    border-bottom: 2px solid #2196f3;
    color: #2196f3;
    appearance: none;
    padding: 10px;
    padding-right: 38px;
    -webkit-appearance: none;
    -moz-appearance: none;
    background-color: #fff;
    /*transition: color 0.3s ease, background-color 0.3s ease, border-bottom-color 0.3s ease; */
    transition: color 0.3s ease, border-bottom-color 0.3s ease;
}

/* For IE <= 11 */
select::-ms-expand {
    display: none;
}

.select-icon {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 30px;
    height: 36px;
    pointer-events: none;
    /* border: 2px solid #962d22;  */
    padding-left: 5px;
    transition: background-color 0.3s ease, border-color 0.3s ease;
}

.select-icon svg.icon {
    transition: fill 0.3s ease;
    fill: #2196f3;
}

select:hover,
select:focus {
    color: #2196f3;
    background-color: white;
    border-bottom-color: #DCDCDC;
}

select:hover~.select-icon,
select:focus~.select-icon {
    background-color: white;
    border-color: #2196f3;
}

select:hover~.select-icon svg.icon,
select:focus~.select-icon svg.icon {
    fill: #2196f3;
}

.switches {
    justify-content:  space-between;
}
</style>
