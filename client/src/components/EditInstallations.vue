<template>
  <div>
   <div class="row">
        <div class="col-sm-12">
          <table class="table table-hover">
            <thead class="thead-dark">
              <tr>
                 <th scope="col">{{ getUserName }}</th>
                <th scope="col">Channel Name</th>                               
                <th scope="col">Active Channel</th>
              </tr>
            </thead>
            <tbody id="showres">
             <tr v-for="vals in getInstallations(getInstId)" v-bind:key="vals.TagGroupID">
              <td></td>
                <td>{{ vals.TagName }}</td>              
                <td>
                <label class="switch">
                <input
                type="checkbox"
                :name="vals.TagGroupID"
                :value="vals.Active"
                :checked="vals.Active"
                @change="onChange(vals)"
                >
                <span class="slider round"></span>
                </label>
                </td>
              </tr> 
            </tbody>
          </table>
        </div>
      </div>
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
    }
  },
  methods: {
    getInstallations(id) {
    var selectedInstallations = this.$store.state.installations.allInstallations.find(item => item.id === id);

    var allInstallations = this.$store.state.installations.channels.map((item) =>
        selectedInstallations.instChannels.some((x) => x.TagGroupID === item.TagGroupID)
        ? { Active: 1, TagGroupID: item.TagGroupID, TagName: item.TagName }
        : { Active: 0, TagGroupID: item.TagGroupID, TagName: item.TagName }
    );

    return allInstallations
    },
    onChange(vals) {
      this.$store.dispatch("installations/updateActiveChannel", { TagGroupID:  vals.TagGroupID, InstId: this.$store.state.installations.instId })    
    },
  }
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
  -webkit-transition: .4s;
  transition: .4s;
}

.slider:before {
  position: absolute;
  content: "";
  height: 26px;
  width: 26px;
  left: 4px;
  bottom: 4px;
  background-color: white;
  -webkit-transition: .4s;
  transition: .4s;
}

input:checked + .slider {
  background-color: #2196F3;
}

input:focus + .slider {
  box-shadow: 0 0 1px #2196F3;
}

input:checked + .slider:before {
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
</style>
