<template>
    <div class="row">
        <div class="col">
            <div class="card card-custom-wide">
                <div class="text-center">
                    <a href="https://ddbc.io/" title="ddbc home page"><img class="img-fluid ddbclg"
                            src="../assets/ddbclogo.png" alt="Avatar"></a>
                </div>

                <div class="card-body">
                    <form id="query-form" method="GET" action>
                        <div class="input-group mb-3">
                            <div class="input-group">
                                <div class="input-group-prepend">
                                    <span class="input-group-text" id="search">
                                        <font-awesome-icon icon="search" aria-hidden="true" />
                                    </span>
                                </div>
                                <input type="text" v-model="searchval" class="form-control" id="search"
                                    placeholder="Search" aria-label="search" aria-describedby="search"><a tabindex="0"
                                    role="button" data-toggle="popover" data-trigger="focus" title="DDBC Search"
                                    data-content="Use this search field to find messages via submitted text">                                    
                                    <font-awesome-icon icon="info-circle" class="mr" aria-hidden="true" /></a>
                            </div>
                        </div>

                        <div class="input-group mb-2 d-flex flex-row">
                            <div class="input-group-prepend">
                                <span class="input-group-text" id="tags">
                                   <font-awesome-icon icon="tags" aria-hidden="true" />
                                </span>
                            </div>

                            <div class="form-item">
                                <div class="select-wrap">
                                    <select v-model="searchtags" name="query-tags" id="select"
                                        class="custom-select tddl" required>
                                        <option selected value></option>
                                        <option value="ad">ad</option>
                                        <option value="ascii-art">ascii-art</option>
                                        <option value="birthday">birthday</option>
                                        <option value="chat">chat</option>
                                        <option value="code">code</option>
                                        <option value="conspiracy">conspiracy</option>
                                        <option value="emoticon">emoticon</option>
                                        <option value="eulogy">eulogy</option>
                                        <option value="favorite">favorite</option>
                                        <option value="hello">hello</option>
                                        <option value="holiday">holiday</option>
                                        <option value="insult">insult</option>
                                        <option value="link">link</option>
                                        <option value="love">love</option>
                                        <option value="marriage">marriage</option>
                                        <option value="meme">meme</option>
                                        <option value="meta">meta</option>
                                        <option value="poetry">poetry</option>
                                        <option value="quote">quote</option>
                                        <option value="religion">religion</option>
                                        <option value="satoshi">satoshi</option>
                                        <option value="signature">signature</option>
                                        <option value="test">test</option>
                                        <option value="tribute">tribute</option>
                                        <option value="xss">xss</option>
                                    </select>
                                </div>

                            </div>
                            <a tabindex="0" role="button" class="" data-toggle="popover" data-trigger="focus"
                                title="DDBC Tags Search"
                                data-content="Use this search field to find messages via DDBC Tags">
                                <font-awesome-icon icon="info-circle" class="mr" aria-hidden="true" />
                                </a>


                            <button id="filter-button" type="button" class="btn bg-success text-white ml-auto"
                                style="margin-right:1rem;" @click="search">Search</button>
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

                this.$store.dispatch('messages/callurl')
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
            },
            searchtags: {
                get() {
                    return this.$store.state.messages.filter.tags
                },
                set(value) {
                    this.$store.commit('messages/updatetags', value)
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
</style>