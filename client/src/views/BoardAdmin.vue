<template>
  <div class="container">
    <Navigation></Navigation>
    <div class="alert alert-dark profile-card">
      <div class="row gridbor">
        <div class="col-sm-8">
          <h2 style="font-size: 2rem;" class="rowtop text-left">{{ title.TagName }}</h2>
        </div>
        <div class="col-sm-4">
          <v-select
            label="TagName"
            v-model="selected"
            :options="channels"
            @input="setSelected"
          ></v-select>
        </div>
      </div>

      <div class="row">
      <div class="col-sm-12">
        <table class="table table-hover">
          <thead class="thead-dark">
            <tr>
              <th scope="col">SSML</th>
              <th scope="col">VoiceID</th>
              <th scope="col">Order</th>
              <th scope="col">Play</th>
              <th scope="col">Edit</th>
              <th scope="col">Delete</th>
            </tr>
          </thead>
          <tbody id="showres">
            
              <tr v-for="vals in results" v-bind:key="vals.MID">
                <td v-html="vals.SSML">{{ vals.SSML }}</td>
                <td>{{ vals.VoiceId }}</td>
                <th scope="row">{{ vals.SORTID }}</th>
                <td>
                  <button
                    class="buttons red pull-right"                    
                    @click="sendSsml(vals.MID)">
                    PLAY
                  </button>
                </td>
                <td style="display:none;">{{ vals.MID }}</td>
                <td>
                  <a
                    href="/datatables/editpolly.htm?mid= vals.MID &chid= selectchannel "
                    ><font-awesome-icon icon="edit" aria-hidden="true"
                  /></a>
                </td>
                <td>
                  <a href="#"
                    ><font-awesome-icon icon="trash-alt" aria-hidden="true"
                  /></a>
                </td>
              </tr>
            
          </tbody>
        </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import UserService from "../services/user.service";
import Navigation from "@/views/Navigation";

import "vue-select/dist/vue-select.css";

export default {
  name: "Admin",
  data() {
    return {
      channels: [],
      selected: { TagGroupID: "1", TagName: "Love" },
    };
  },
  mounted() {
    UserService.getAdminBoard().then(
      (response) => {
        this.channels = response.data.map((a) => ({
          TagName: a.TagName.replace("-", " ").replace(/\b\w/g, function(c) {
            return c.toUpperCase();
          }),
          TagGroupID: a.TagGroupID,
        }));
      },
      (error) => {
        this.channels =
          (error.response && error.response.data) ||
          error.message ||
          error.toString();
      }
    );
  },
  beforeMount() {
    this.$store.dispatch("admin/getmessages", "1");
  },
  components: {
    Navigation: Navigation,
  },
  computed: {
    results() {
      return this.$store.state.admin.results;
    },
    title() {
      return this.selected;
    },
  },
  methods: {
    setSelected(value) {
      this.$store.dispatch("admin/getmessages", value.TagGroupID);
    },
    sendSsml(val) {
      this.$store.dispatch("admin/playmessage", val)
    }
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
.gridbor {
padding-bottom:.75rem;
}
</style>
