<template>
<div>
    <div class="row alert alert-info ei" role="alert">
        <div class="alert " role="alert" v-for="vals in getInstallations(getInstId)" v-bind:key="vals.TagGroupID">
            {{ vals.TagName }}
            <label class="switch">
                <input type="checkbox" :name="vals.TagGroupID" :value="vals.Active" :checked="vals.Active" @change="onChange(vals)" />
                <span class="slider round"></span>
            </label>
        </div>

    </div>
    <form class="form-inline" @submit.prevent="saveNewChannel">
        <div class="form-group">
            <label class="control-label">Create New Channel:</label>
            <div class="ml-2">
                <input type="text" class="form-control" placeholder="channel name" v-model="newChannel">               
            </div>
        </div>
        <div class="form-group">
            <div class="col-sm-offset-2 col-sm-12 mb-3">
                <button type="submit" class="btn btn-primary">add channel</button>
            </div>
        </div>
    </form>
</div>
</template>

<script>
export default {
    name: "EditInstallations",
    computed: {
        getUserName() {
            //return this.userInst.installations;
            return this.$store.state.installations.instName;
        },
        getInstId() {
            return this.$store.state.installations.instId;
        },
    },
    data() {
        return {
            newChannel: ''
        }
    },
    methods: {
        getInstallations(id) {
            var selectedInstallations = this.$store.state.installations.allInstallations.find(
                (item) => item.id === id
            );

            var allInstallations = this.$store.state.installations.channels.map(
                (item) =>
                selectedInstallations.instChannels.some(
                    (x) => x.TagGroupID === item.TagGroupID
                ) ? {
                    Active: 1,
                    TagGroupID: item.TagGroupID,
                    TagName: item.TagName
                } : {
                    Active: 0,
                    TagGroupID: item.TagGroupID,
                    TagName: item.TagName
                }
            );

            return allInstallations;
        },
        onChange(vals) {
            this.$store.dispatch("installations/updateActiveChannel", {
                TagGroupID: vals.TagGroupID,
                InstId: this.$store.state.installations.instId,
            });
        },
        saveNewChannel() {
            this.$store.dispatch("installations/addNewChannel", this.newChannel);
        }
    },
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->

<style scoped>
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

.ei {
    margin-top: 1rem;
}
</style>
