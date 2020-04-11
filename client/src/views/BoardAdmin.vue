<template>
  <div class="container">
    <Navigation></Navigation>
    <div class="row">
      <div class="col">
        <div class="alert alert-dark profile-card">
          <h3>{{ content }}</h3>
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
      content: ""
    };
  },
  mounted() {
    UserService.getAdminBoard().then(
      response => {
        this.content = response.data;
      },
      error => {
        this.content =
          (error.response && error.response.data) ||
          error.message ||
          error.toString();
      }
    );
  },
  components: {
    Navigation: Navigation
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
