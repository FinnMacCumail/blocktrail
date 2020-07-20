<template>
<div>
 <div class="row">
        <div class="col-sm-12">
          <table class="table table-hover">
            <thead class="thead-dark">
              <tr>
                <th scope="col">Username</th>                               
                <th scope="col">Email</th>
                <th scope="col">Roles</th>
                <th scope="col">Edit</th>
                <th scope="col">Delete</th>
              </tr>
            </thead>
            <tbody id="showres">
              <tr v-for="vals in allusers" v-bind:key="vals.id">
                <td>{{ vals.username }}</td>              
                <td>
                {{ vals.email }}
                </td>
                <td>
                    <span v-for="roles in vals.roles" >{{roles}} </span>
                </td>
                <td>
                <!-- <a :href="`/api/getuser/${vals.id}`"><font-awesome-icon icon="edit" aria-hidden="true"/></a> -->
                <edituser :id="vals.id"></edituser>
                </td>
                <td>
                <deleteuser :id="vals.id">
                </deleteuser>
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
import deleteuser from "@/components/DeleteUser"
import edituser from "@/components/EditUser"

export default {
  name: "GetUsers",
  data() {
    return {
        users: []
    }
  },
  computed: {
  // console.log("computed" + this.$store.state.admin.users)
    allusers() {
      return this.$store.state.admin.users;
    }
  },
  components: {
    deleteuser: deleteuser,
    edituser
  },
  methods: {
   
  },
  beforeMount() {
    // if (this.currentuser === null) {
    //   this.$router.push("/profile");
    // } else if (!this.currentuser.roles.includes("ROLE_ADMIN")) {
    //   this.$router.push("/profile");
    // }
    this.$store.dispatch("admin/getusers");
  },
  created() {
    
  },
  mounted() {
   
  }
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
</style>
