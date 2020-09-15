<template>
  <div class="container">
    <Navigation></Navigation>
    <div class="alert alert-dark profile-card">
      <header>
        <h3>
          <strong><a href="/admin">{{ getUsername }}</a></strong>
        </h3>
      </header>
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
                <span @click="changeInstallation(ins.id)" class="sh">
                  {{ ins.name }}
                </span>
              </td>
              <td>
                <label class="switch">
                  <input
                    type="checkbox"
                    :name="ins.id"
                    :value="ins.isActive"
                    :checked="ins.isActive"
                    @change="onChange(ins)"
                  />
                  <span class="slider round"></span>
                </label>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="row">
      <div class="col">
        <EditInstallations></EditInstallations>
      </div>
    </div>
    <div v-if="showChannels">
      <EditInstChannels></EditInstChannels>
    </div>
    <div v-if="showModal" class="modal-route">
      <div class="modal-content">
        <router-view
          @selected="handleSelected($event)"
          @changechannel="changechannel"
        ></router-view>
      </div>
    </div>
  </div>
</template>

<script>
import Navigation from "@/views/Navigation";
//import EditChannels from "@/components/EditChannels";
import EditInstallations from "@/components/EditInstallations";
import deletemodal from "@/components/DeleteModal";
import EditInstChannels from "@/components/EditInstChannels";

import "vue-select/dist/vue-select.css";

export default {
  name: "InstUser",
  watch: {
    $route: {
      immediate: true,
      handler: function(newVal) {
        this.showModal = newVal.meta && newVal.meta.showModal;
      },
    },
  },
  data() {
    return {
      showModal: false,
      currentuser: this.$store.state.auth.user,
    };
  },
  computed: {
    getInstallations() {
      //return this.userInst.installations;
      return this.$store.state.installations.allInstallations;
    },
    getUsername() {
      return this.$store.state.installations.userName;
    },
    showChannels() {
      return this.$store.state.installations.showChannels;
    }
  },
  components: {
    Navigation: Navigation,
    //Editchannels: EditChannels,
    EditInstallations: EditInstallations,
    deletemodal: deletemodal,
    EditInstChannels: EditInstChannels
  },
  methods: {
    onChange(value) {
      console.log("onchange: " + value);
      this.$store.dispatch("installations/updateins", {
        id: value.id,
        isActive: !value.isActive,
      });
    },
    
    changeInstallation(id) {

      this.$store.commit("installations/changeInstallation", id);
      const { TagName,TagGroupID } = this.$store.state.installations.allInstallations.find(item => item.id === id).instChannels[0];
      this.$store.commit("admin/setActiveChannel", { TagName,TagGroupID });
    },
  },
  beforeMount: async function() {
    //const name = this.$route.params.user;
    const id = this.$route.params.id;
    console.log("id: " + id);
    await this.$store.dispatch("admin/Getchannels");
    await this.$store.dispatch("installations/GetInstChannels",id);
    await this.$store.dispatch('messages/GETVOICES');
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

input:checked + .slider {
  background-color: #2196f3;
}

input:focus + .slider {
  box-shadow: 0 0 1px #2196f3;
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
<style lang="scss" scoped>
.contact-list {
  .item {
    &:not(:last-child) {
      margin-bottom: 8px;
    }

    padding: 16px;
    border-radius: 4px;
    border: solid 1px #efefef;
  }
}

.modal-route {
  width: 100%;
  height: 100%;
  position: fixed;
  top: 0;
  left: 0;
  background: rgba($color: #000000, $alpha: 0.5);

  .modal-content {
    width: 50%;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: white;
  }
}
</style>
