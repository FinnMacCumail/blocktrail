<template>
<div class="row">
    <div class="col">
        <div class="card card-custom-wide">
            <div class="text-center">
                <a href="https://ddbc.io/" title="ddbc home page"><img class="img-fluid ddbclg" src="../assets/ddbclogo.png" alt="Avatar"></a>
            </div>

            <div class="card-body">
                <form id="query-form" method="GET" action>
                    <div class="input-group">

                        <div class="input-group">

                            <div class="input-group-prepend">
                                <span class="input-group-text" id="search">
                                    <font-awesome-icon icon="search" aria-hidden="true" />
                                </span>
                            </div>

                            <input type="text" v-model="searchval" class="form-control mr-1" placeholder="Search the blockchain for hidden messages" 
                            onfocus="this.placeholder = ''"
                            onblur="this.placeholder = 'Search the blockchain for hidden messages'"
                            aria-label="search" aria-describedby="search">
                            <a tabindex="0" role="button" data-toggle="popover" data-trigger="focus" title="DDBC Search" data-content="Use this search field to find messages via submitted text">
                                <font-awesome-icon icon="info-circle" class="mr" aria-hidden="true" />
                            </a>
                            <button id="filter-button" type="button" class="btn bg-success text-white ml-5" @click="search" >submit</button>

                        </div>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>
</template>

<script>
export default {
    name: "Details",
    props: ["filter"],
    methods: {
        search() {
            this.$store.commit('messages/clearsearch')

            this.$store.dispatch('messages/search')
        }
    },
    computed: {
        searchval: {
            get() {
                return this.$store.state.messages.filter.searchstr
                // return ""
            },
            set(value) {
                this.$store.commit('messages/updatesearch', value)
            }
        }
    },
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->

<style scoped>
.ddbclg {
    padding: .9rem .9rem 0 .9rem;
}
.card-body {
    padding-bottom: 0rem;
}

::-webkit-input-placeholder {
   font-style: italic;
}
:-moz-placeholder {
   font-style: italic;  
}
::-moz-placeholder {
   font-style: italic;  
}
:-ms-input-placeholder {  
   font-style: italic; 
}






