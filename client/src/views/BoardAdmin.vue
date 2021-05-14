<template>
  <div class="container">
    <Navigation></Navigation>
    <getusers class="mtop"></getusers>
    <registerModal></registerModal>
  </div>
</template>

<script>
import {admin} from '@/store/admin/admin.module.js'
import Navigation from "@/views/Navigation";
import deletemodal from "@/components/DeleteModal";

import getUsers from "@/components/GetUsers";
import registerModal from "@/components/RegisterModal";

export default {
  name: "Admin",
  data() {
    return {
      showModal: false,
      currentuser: this.$store.state.auth.user,
    };
  },
    beforeCreate() {        
       this.$store.registerModule('admin', admin);
    },
  beforeMount() {
    if (this.currentuser === null) {
      this.$router.push("/profile");
    } else if (!this.currentuser.roles.includes("ROLE_ADMIN")) {
      this.$router.push("/profile");
    }
    this.$store.dispatch("admin/getusers");

    document.body.classList.add('bg-ad');
  },
  components: {
    Navigation: Navigation,
    deletemodal: deletemodal,
    getusers: getUsers,
    registerModal: registerModal,
  },
};
</script>

<style scoped>
.mtop {
    margin-top:2rem;
    margin-left:1rem;
    margin-right:1rem;
}

.profile-card {
  background-color: #f7f7f7;
}

.profile-card ul {
  list-style: none;
}

.gridbor {
  padding-bottom: 0.75rem;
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
