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
                    <option v-for="ins in getInstallations()" v-bind:key="ins.installationid" class="dropdown-item" @click="changeInstallation(ins.installationid)" :class="{ 'active':checkisactive(ins.installationid) }">
                        {{ ins.installationName }}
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
                <!-- <input type="checkbox" :name="getinstallationid" :value="activeinstallation()" :checked="activeinstallation()" /> -->
                <input type="checkbox" :name="getinstallationid" :checked="activeinstallationcheck()" :value="activeinstallationcheck()" @change="onChange({ id: getinstallationid, isActive: activeinstallationcheck() })" />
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
</div>
</template>

<script>
import Navigation from "@/views/Navigation";
import {
    newinstallations
} from '@/store/admin/newinstallations.module';
import { messages } from '@/store/messages.module';

export default {
    name: "AdminUserInstallations",
    data() {
        return {
            showInstChannels: true,
            showInstallations: true,
        };
    },
    computed: {

        getinstallationid() {
            return this.$store.state.newinstallations.activeinstallationid;
        },
        showChannels() {
            return this.$store.state.newinstallations.showChannels;
        },
    },
    components: {
        Navigation: Navigation,

    },
    beforeCreate() {
        this.$store.registerModule('newinstallations', newinstallations);
        this.$store.registerModule('messages', messages);
    },
    created: async function () {
        const id = this.$route.params.id;
        await this.$store.dispatch("newinstallations/userinstallations", id);

        // add grey bg color
        document.body.classList.add('bg-ad');
    },
    beforeDestroy() {
        this.$store.unregisterModule('newinstallations');
    },
    methods: {
        checkisactive(id) {
            return this.$store.state.newinstallations.activeinstallationid === id ? true : false;
        },
        changeInstallation(id) {

            this.$store.commit("newinstallations/activeinstallationSet", id);
        },
        activeinstallationcheck() {
            return this.$store.getters['newinstallations/getActiveInst'](this.$store.state.newinstallations.activeinstallationid);
        },
        onChange(value) {
            this.$store.dispatch("newinstallations/activeinstallationupdate", {
                id: value.id,
                isActive: !value.isActive,
            });
        },
        getInstallations() {
            return this.$store.state.newinstallations.allinstallations.map((item) => {
                return {
                    installationid: item.installationid,
                    installationName: item.installationName
                }
            });
        },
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
    justify-content: space-between;
}
</style>
