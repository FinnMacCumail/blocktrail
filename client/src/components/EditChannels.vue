<template>
  <div>
   <div class="row">
        <div class="col-sm-12">
          <table class="table table-hover">
            <thead class="thead-dark">
              <tr>
                 <th scope="col">{{ this.inst.name }}</th>
                <th scope="col">Channel Name</th>                               
                <th scope="col">Active Channel</th>
              </tr>
            </thead>
            <tbody id="showres">
            <tr v-for="vals in installations()" v-bind:key="vals.TagGroupID">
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
  name: "EditChannels",
  props: {
    inst: Object
  },

  data() {
    return {
      currentuser: this.$store.state.auth.user,
      activeInstChannels: this.inst.allInstallations
    };
  },
  methods: {
   onChange(vals) {
     this.activeInstChannels[vals.TagGroupID-1].Active = !vals.Active;
     this.$store.dispatch("admin/updateActiveChannel", { TagGroupID:  vals.TagGroupID, InstId: this.inst.id })    
   },
   installations() {
      return this.activeInstChannels
    }
  },
  beforeMount() {
    if (this.currentuser === null) {
      this.$router.push("/profile");
    } else if (!this.currentuser.roles.includes("ROLE_ADMIN")) {
      this.$router.push("/profile");
    }  
  },
  beforeUpdate() {
    // life cycle hook that assigns prop to component data on installation change
    this.activeInstChannels = this.inst.allInstallations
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
