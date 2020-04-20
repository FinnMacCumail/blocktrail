<template>
  <div class="container">
    <Navigation></Navigation>
    <div class="alert alert-dark profile-card">
      <div class="col-md-6">>
        <h4>Channel List</h4>
        <ul>
          <li v-for="(channel, index) in channels" :key="index">
            <router-link
              :to="{
                name: 'customer-details',
                params: { customer: channel, id: channel.TagGroupID },
              }"
            >
              {{ channel.TagName }}
            </router-link>
          </li>
        </ul>
      </div>

      <div class="row rowtop">
        <div class="col-md-3">
          <select class="custom-select" id="tag-choice">
            <option value="1">Love</option>
            <option value="2">Adverts</option>
            <option value="3">Tales</option>
            <option value="4">Hello World</option>
            <option value="5">Memorials</option>
            <option value="6">Poetry</option>
            <option value="7">Shout Out</option>
            <option value="8">Faith</option>
          </select>
        </div>
        <div class="col">
          <table class="table">
            <thead>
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
              <!-- <select v-model="selected">
          <option v-for="result in results" v-bind:value="result.SSML">
            {{ result.SSML }}
          </option>
        </select>
        <span>Selected: {{ selected }}</span> -->
              <template v-for="vals in results">
                <tr>
                  <td v-html="vals.SSML">{{ vals.SSML }}</td>
                  <td>{{ vals.VoiceId }}</td>
                  <th scope="row">{{ vals.SORTID }}</th>
                  <td>
                    <button
                      class="buttons red pull-right"
                      data-action="ssml.helpers.sendSsml()"
                      id="myButton"
                    >
                      PLAY
                    </button>
                  </td>
                  <td style="display:none;">{{ vals.MID }}</td>
                  <td>
                    <a
                      href="/datatables/editpolly.htm?mid= vals.MID &chid= selectchannel "
                      ><i class="fa fa-pencil" aria-hidden="true"></i
                    ></a>
                  </td>
                  <td>
                    <a href="#"
                      ><i class="fa fa-trash" aria-hidden="true"></i
                    ></a>
                  </td>
                </tr>
              </template>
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

export default {
  name: "Admin",
  data() {
    return {
      channels: [],
      selected: "love",
      messages: [],
    };
  },
  mounted() {
    UserService.getAdminBoard().then(
      (response) => {
        this.channels = response.data;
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
    this.$store.dispatch("admin/getmessages");
  },
  components: {
    Navigation: Navigation,
  },
  computed: {
    results() {
      return this.$store.state.admin.results;
    },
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

</style>
