<template>
  <div>
    <div class="row">
      <div class="col">
        <div class="card card-custom-wide">
          <div
            class="card-custom-wide-img"
            style="background-image: url(http://res.cloudinary.com/d3/image/upload/c_scale,q_auto:good,w_1110/trianglify-v1-cs85g_cc5d2i.jpg);"
          ></div>
          <div class="card-custom-avatar">
            <img
              class="img-fluid"
              src="http://res.cloudinary.com/d3/image/upload/c_pad,g_center,h_200,q_auto:eco,w_200/bootstrap-logo_u3c8dx.jpg"
              alt="Avatar"
            >
          </div>
          <div class="card-body">
            <h4 class="card-title">Blockchain Query</h4>
            <form id="query-form" method="GET" action>
              <div class="input-group mb-3">
                <div class="input-group-prepend">
                  <span class="input-group-text" id="tags">
                    <i class="fa fa-tags" aria-hidden="true"></i>
                  </span>
                </div>

                <div class="form-item">
                  <div class="select-wrap">
                    <select
                      v-model="filter.tags"
                      name="query-tags"
                      id="select"
                      class="custom-select tddl"
                      required
                    >
                      <option selected value>tags</option>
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
              </div>
              <div class="input-group mb-3">
                <div class="input-group">
                  <div class="input-group-prepend">
                    <span class="input-group-text" id="search">
                      <i class="fa fa-search" aria-hidden="true"></i>
                    </span>
                  </div>
                  <input
                    type="text"
                    v-model="filter.search"
                    class="form-control"
                    id="search"
                    placeholder="Search"
                    aria-label="search"
                    aria-describedby="search"
                  >
                </div>
              </div>

              <div class="form-group">
                <button
                  id="filter-button"
                  type="button"
                  class="btn btn-primary"
                  @click="search"
                >Search</button>
              </div>
            </form>
          </div>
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
      this.$emit('click-search')
    }
  }
};

</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
</style>
