<template>
  <div class="container">
    <Navigation></Navigation>

    <div class="row">
      <div class="col">
        <div class="alert alert-dark profile-card">
          <header>
            <h3>
              <strong>{{ currentUser.username }}</strong> Profile
            </h3>
          </header>
          <hr>
          <p>
            <strong>Token:</strong>
            {{ currentUser.accessToken.substring(0, 20) }} ...
            {{
              currentUser.accessToken.substr(
                currentUser.accessToken.length - 20
              )
            }}
          </p>
          <p>
            <strong>Id:</strong>
            {{ currentUser.id }}
          </p>
          <p>
            <strong>Email:</strong>
            {{ currentUser.email }}
          </p>
          <strong>Roles:</strong>
          <ul>
            <li v-for="(role, index) in currentUser.roles" :key="index">
              {{ role }}
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="row">
      <div class="col">
         <component :is="isadmin"></component>
      </div>
    </div>
  </div>
</template>

<script>
import Navigation from "@/views/Navigation";
import EditChannels from  "@/components/EditChannels";


export default {
  name: "Profile",
  computed: {
    currentUser() {
      return this.$store.state.auth.user;
    },
    isadmin() {
      return this.$store.state.auth.user.roles.includes("ROLE_ADMIN") ?  'Editchannels'  : ''
    }
  },
  mounted() {
    if (!this.currentUser) {
      this.$router.push("/login");
    }
  },
  components: {
    Navigation: Navigation,
    Editchannels: EditChannels
  }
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
