<template>
    <div class="row">
      <div class="col">
        <div class="card card-custom-wide">
          <div
            class="text-center"            
          >
         <a href="https://ddbc.io/" title="ddbc home page"><img
              class="img-fluid"
              src="../assets/ddbclogo.png"
              alt="Avatar"
            ></a>
          </div>

          <div class="card-body">
            <form id="query-form" method="GET" action>
              <div class="input-group mb-3">
                <div class="input-group">
                  <div class="input-group-prepend">
                    <span class="input-group-text" id="search">
                      <i class="fa fa-search" aria-hidden="true"></i>
                    </span>
                  </div>
                  <input
                    type="text"
                    v-model="searchval"
                    class="form-control"
                    id="search"
                    placeholder="Search"
                    aria-label="search"
                    aria-describedby="search"
                  ><a tabindex="0" role="button" data-toggle="popover" data-trigger="focus" title="DDBC Search" data-content="Use this search field to find messages via submitted text"><i class="fa fa-info-circle  mr" aria-hidden="true"></i></a>
                </div>                
              </div>

              <div class="input-group mb-3 d-flex flex-row my-flex-container" >

                <div class="input-group-prepend">
                  <span class="input-group-text mr-auto my-flex-item" id="tags">
                    <i class="fa fa-tags" aria-hidden="true"></i>
                  </span>
                </div>

                <div class="form-item mr-auto my-flex-item">
                  <div class="select-wrap">
                    <select
                      v-model="searchtags"
                      name="query-tags"
                      id="select"
                      class="custom-select tddl"
                      required
                    >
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
                <a tabindex="0" role="button" class="ml-auto p-2" data-toggle="popover" data-trigger="focus" title="DDBC Search" data-content="Use this search field to find messages via submitted text"><i class="fa fa-info-circle  mr" aria-hidden="true"></i></a>
 

                <button
                  id="filter-button"
                  type="button"
                  class="btn bg-success text-white my-flex-item"
                  @click="search"
                >Search</button>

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
      this.$store.commit('clearsearch')

      this.$store.dispatch('callurl')
    }
  },
  computed: {
    searchval: {
      get() {
        return this.$store.state.filter.searchstr
       // return ""
      },
      set(value) {
        this.$store.commit('updatesearch', value)
      }
    },
    searchtags:{
      get() {
        return this.$store.state.filter.tags
      },
      set(value) {
        this.$store.commit('updatetags', value)
      }
    }
  },
};

</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
</style>
