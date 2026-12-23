<template>
<div id="results">
    <result v-for="result in results" :rownum="result.rownum" :key="result.transaction_hash" :is-selected="selectedItem" @selected="handleSelected($event)" :id="'r' + result.transaction_hash" v-on="$listeners"></result>
</div>
</template>

<script>
import Result from "./Result.vue";

export default {
    name: "Results",
    components: {
        Result
    },
    computed: {
        results() {           
            return this.$store.state.messages.results
        }
    },
    data() {
        return {
            selectedItem: null
        };
    },
    methods: {
        handleSelected(transaction_hash) {
            if (this.selectedItem) {
                if (this.selectedItem == transaction_hash) {
                    this.selectedItem = null;
                    this.$scrollTo('#' + 'r' + transaction_hash, 500, {
                        container: 'body'
                    });
                } else {
                    this.selectedItem = transaction_hash;
                    this.$scrollTo('#' + 'r' + transaction_hash, 500, {
                        container: 'body',
                        offset: -600
                    });
                }
            } else {
                this.selectedItem = transaction_hash;
                this.$scrollTo('#' + 'r' + transaction_hash, 500, {
                    container: 'body'
                });
            }
        }
    }
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->

<style scoped>
</style>
