<template>
  <div class="container">
    <Navigation></Navigation>
    
   <div class="row">
      <div class="col">
        <div class="alert alert-dark profile-card">
          <header>
            <h3><strong>{{ getUsername }} </strong> <small class="text-muted"> - Installations</small></h3>
          </header>
        </div>
      </div>
    </div>

    <div class="row">
    <div class="col">
      <table class="table table-hover">
        <thead class="thead-dark">
          <tr>
            <th scope="col">Installation Name</th>
            <th>Is Active</th>
          </tr>
        </thead>
        <tbody id="showres">
         <tr v-for="ins in getInstallations" v-bind:key="ins.id">         
            <td align="center">
             <span @click="changeInstallation(ins)" class="sh"> {{ ins.name }} </span>
            </td>
            <td>
                <label class="switch">
                <input
                type="checkbox"
                :name="ins.id"
                :value="ins.isActive"
                :checked="ins.isActive"
                @change="onChange(ins)"
                >
                <span class="slider round"></span>
                </label>
                </td>
          </tr>          
        </tbody>
      </table>
      </div>
    </div>

    <div class="row" v-if="showChannels">
      <div class="col">
         <Editchannels v-if="inst.allInstallations" :inst="inst"></Editchannels>
      </div>
    </div>

  </div>
</template>

<script>
import Navigation from "@/views/Navigation";
import EditChannels from "@/components/EditChannels";

export default {
  name: "Installations",
  data() { 
    return {
      showChannels: true,
      inst: {}
    };
  }, 
  computed: {
    getInstallations() {
      return this.$store.state.admin.users        
        .filter(i => i.id == this.$route.params.id)
        .map(user => user.installations)
        .reduce((a,b) => a.concat(b))
    },
    getUsername() {
      return this.$store.state.admin.users        
        .filter(i =>  i.id == this.$route.params.id)
        .map(user =>user.username)
        .reduce((a,b) => a.concat(b))
    }
  },
  components: {
    Navigation: Navigation,
    Editchannels: EditChannels,
  },
  methods: {
    onChange(value) {
     this.$store.dispatch("admin/updateins", {id: value.id, isActive: !value.isActive});
    },
    async changeInstallation(ins) {
      const { name, id } = ins;
      var selectedInstallations = await this.$store.dispatch("admin/GetInstChannels", id);
      var allInstallations = await this.$store.state.admin.channels.map(item => 
        selectedInstallations.some(x => x.TagGroupID === item.TagGroupID) ? { Active: 1, TagGroupID: item.TagGroupID, TagName: item.TagName } : { Active: 0, TagGroupID: item.TagGroupID, TagName: item.TagName }
      );
      this.inst = { name, id, allInstallations };
    }
  },
  created: async function() {   
    const { name, id } = await this.$store.state.admin.users        
        .filter(i => i.id == this.$route.params.id)
        .map(user => user.installations)
        .reduce((a,b) => a.concat(b))[0]

      var selectedInstallations = await this.$store.dispatch("admin/GetInstChannels", id);
      var allInstallations = await this.$store.state.admin.channels.map(item => 
        selectedInstallations.some(x => x.TagGroupID === item.TagGroupID) ? { Active: 1, TagGroupID: item.TagGroupID, TagName: item.TagName } : { Active: 0, TagGroupID: item.TagGroupID, TagName: item.TagName }
      );
      this.inst = { name, id, allInstallations };
  },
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

.sh {
   text-decoration: underline;
    color: green;
}

.sh:link {
  color: green;
}

/* visited link */
.sh:visited {
  color: green;
}

/* mouse over link */
.sh:hover {
  color: #630063;
}

/* selected link */
.sh:active {
   color: green;
}

.sh:hover {
  cursor: pointer;
}

</style>
