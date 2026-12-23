<template>
<div class="fitem2 fchild">
    <select class="form-control chansel" @change="onChange($event.target.value)" v-model="selectValue">
        <option v-for="(selectValue, index) in getSelectValues" :value="selectValue" :key="index" :selected="selectValue === chanid">{{ getdisplayvalues[index] }}</option>
    </select>
    <div v-if="this.error" class="triangle-border top">
        Please select a channel.
    </div>
</div>
</template>

<script>
export default {
    name: "selectChannel",
    data() {
        return {
            selectValue: 1,
        };
    },
    props: {
        selectedUserRating: {
            type: Number,
            required: false,
        },
        transaction_hash: {
            type: String
        },
        error: {
            type: Boolean,
        },
    },
    mounted() {
        this.selectValue = this.selectedUserRating;
    },
    computed: {
        chanid() {
            return this.selectValue;
        },
        // check route get values from messages or admin store
        // NEED TO REFACTOR ADMIN CONDITION
        getSelectValues() {
            return this.$route.name == 'home' ? this.$store.state.messages.channels.map(a => a.id) :
                this.$store.state.installations.allInstallations.find(item => item.id === this.$store.state.installations.instId).instChannels.map(({
                    TagGroupID
                }) => {
                    return TagGroupID
                });
        },
        getdisplayvalues() {            
            // if 'home' set channelname
            // NEED TO REFACTOR ADMIN CONDITION
            return this.$route.name == 'home' ? this.$store.state.messages.channels.map(a => a.channelname) :
                this.$store.state.installations.allInstallations.find(item => item.id === this.$store.state.installations.instId).instChannels.map(({
                    TagName
                }) => {
                    return TagName.replace("-", " ").replace(/\b\w/g, function (c) {
                        return c.toUpperCase();
                    })
                });
        }
    },
    methods: {
        onChange(value) {
            this.$store.commit("messages/updatechannels", { chanid: value, transaction_hash: this.transaction_hash });
        },
    },
};
</script>

<style>
.chansel {
    text-align: left;
}

/* ============================================================================================================================
== BUBBLE WITH A BORDER AND TRIANGLE http://nicolasgallagher.com/pure-css-speech-bubbles/demo/
** ============================================================================================================================ */

/* THE SPEECH BUBBLE
------------------------------------------------------------------------------------------------------------------------------- */

.triangle-border {
    position: relative;
    padding: 15px;
    margin: 1em 0 3em;
    border: 5px solid red;
    color: #333;
    background: #fff;
    /* css3 */
    -webkit-border-radius: 10px;
    -moz-border-radius: 10px;
    border-radius: 10px;
}

/* THE TRIANGLE
------------------------------------------------------------------------------------------------------------------------------- */

.triangle-border:before {
    content: "";
    position: absolute;
    bottom: -20px;
    /* value = - border-top-width - border-bottom-width */
    left: 40px;
    /* controls horizontal position */
    border-width: 20px 20px 0;
    border-style: solid;
    border-color: red transparent;
    /* reduce the damage in FF3.0 */
    display: block;
    width: 0;
}

/* creates the smaller  triangle */
.triangle-border:after {
    content: "";
    position: absolute;
    bottom: -13px;
    /* value = - border-top-width - border-bottom-width */
    left: 47px;
    /* value = (:before left) + (:before border-left) - (:after border-left) */
    border-width: 13px 13px 0;
    border-style: solid;
    border-color: #fff transparent;
    /* reduce the damage in FF3.0 */
    display: block;
    width: 0;
}

/* Variant : top
------------------------------------------ */

/* creates the larger triangle */
.triangle-border.top:before {
    top: -20px;
    /* value = - border-top-width - border-bottom-width */
    bottom: auto;
    left: auto;
    right: 40px;
    /* controls horizontal position */
    border-width: 0 20px 20px;
}

/* creates the smaller  triangle */
.triangle-border.top:after {
    top: -13px;
    /* value = - border-top-width - border-bottom-width */
    bottom: auto;
    left: auto;
    right: 47px;
    /* value = (:before right) + (:before border-right) - (:after border-right) */
    border-width: 0 13px 13px;
}

.fitem2 {
    flex-grow: 2;
}
</style>
