<template>
  <div>
   <div class="row">
        <div class="col-sm-12">
          <table class="table table-hover">
            <thead class="thead-dark">
              <tr>
                <th scope="col">Channel Name</th>                               
                <th scope="col">Active Channel</th>
              </tr>
            </thead>
            <tbody id="showres">
              <tr v-for="vals in channels" v-bind:key="vals.TagGroupID">
                <td>{{ vals.TagName }}</td>              
                
               
                <!-- <td class="contact-list">
                  <router-link
                    tag="div"
                    class="item"
                    :to="`/admin/${vals.MID}`"
                    
                  >
                    <font-awesome-icon icon="edit" aria-hidden="true"/>
                  </router-link>
                </td> -->
                <td>
                  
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
  data() {
    return {
      currentuser: this.$store.state.auth.user
    };
  },
  components: {
    
  },
  computed: {
   channels() {
      return this.$store.state.admin.channels;
    }
  },
  methods: {
   
  },
  beforeMount() {
    if (this.currentuser === null) {
      this.$router.push("/profile");
    } else if (!this.currentuser.roles.includes("ROLE_ADMIN")) {
      this.$router.push("/profile");
    }
    this.$store.dispatch("admin/Getchannels");
  },
  created() {
    
  },
  mounted() {
   
  },
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>

</style>
