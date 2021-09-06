<template>
<div>
    <transition name="modal">
        <div class="modal-mask" @click="closeUser()" v-if="isOpen">
            <div class="card card-container">
                <button type="button" class="bootbox-close-button close" aria-hidden="true" style="margin-top: -10px;" @click.self="closeUser">×</button>
                <img id="profile-img" src="//ssl.gstatic.com/accounts/ui/avatar_2x.png" class="profile-img-card" />
                <form name="form" @submit.prevent="handleEdit">
                    <div v-if="!successful">
                        <div class="form-group">
                            <label for="username">Username</label>
                            <input v-model="user.username" v-validate="'required|min:3|max:20'" type="text" class="form-control" name="username" />
                            <div v-if="submitted && errors.has('username')" class="alert-danger">
                                {{ errors.first("username") }}
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="email">Email</label>
                            <input v-model="user.email" v-validate="'required|email|max:50'" type="email" class="form-control" name="email" />
                            <div v-if="submitted && errors.has('email')" class="alert-danger">
                                {{ errors.first("email") }}
                            </div>
                        </div>

                        <div class="form-group spb">
                            <label for="roles">Roles</label>
                            <v-select v-model="user.roles" multiple :options="$store.state.admin.ddbcroles"></v-select>
                        </div>

                        <div class="form-group card inst" v-if="isModbox">
                            <div class="panel panel-default">
                                <div class="panel-body" v-for="(applicant, counter) in user.installations" v-bind:key="counter">
                                    <span @click="deleteInstallation(counter, applicant.id)">x</span>
                                    <label for="duration">{{counter+1}}. Installation name:</label>
                                    <input type="text" v-model="applicant.name" required>

                                </div>
                            </div>
                            <button @click="addInstallation">Add another installation</button>
                        </div>

                        <div class="form-group">
                            <button class="btn btn-primary btn-block">Save</button>
                        </div>
                    </div>
                </form>

                <div v-if="message" class="alert" :class="successful ? 'alert-success' : 'alert-danger'">
                    {{ message }}
                </div>
            </div>
        </div>
    </transition>
    <div v-if="!isOpen">
        <div class="cu" @click="getuser(id)">
            <font-awesome-icon icon="edit" aria-hidden="true" />
        </div>
    </div>
</div>
</template>

<script>
import User from "../models/user";

import "vue-select/dist/vue-select.css";

export default {
    name: "EditUser",
    props: {
        id: {
            type: Number,
            required: false,
        }
    },
    data() {
        return {
            user: {},
            submitted: false,
            successful: false,
            message: "",
            currentuser: this.$store.state.auth.user,
            isOpen: false,
            isModbox: false
        };
    },
    mounted() {
        if (this.currentuser === null) {
            this.$router.push("/profile");
        } else if (!this.currentuser.roles.includes("ROLE_ADMIN")) {
            this.$router.push("/profile");
        }

        document.addEventListener("keydown", (e) => {
            var key = e.key || e.keyCode;
            if (this.isOpen && key === 'Escape' || key === 'Esc' || key === 27) {
                this.isOpen = false;
            }
        });

    },
    computed: {
        foo() {
            return this.user.roles;
        }
    },
    watch: {
        foo(value) {
            if (value.some(item => item === "moderator")) {
                this.isModbox = true
                if (!this.user.installations.some(item => item.hasOwnProperty('name'))) {
                    this.user.installations.push({
                        name: ""
                    })
                }
            } else {
                this.isModbox = false
            }
        }
    },
    methods: {
        handleEdit() {
            this.message = "";
            this.submitted = true;
            this.$validator.validate().then((isValid) => {
                if (isValid) {
                    this.$store.dispatch("admin/edituser", this.user).then(
                        (response) => {
                            this.isOpen = false
                            this.user = response.data
                        },
                        (error) => {
                            this.message =
                                (error.response && error.response.data) ||
                                error.message ||
                                error.toString();
                            this.successful = false;
                        }
                    );
                }
            });
        },
        closeUser() {
            this.submitted = false,
                this.successful = false,
                this.isOpen = false,
                this.message = ""
        },
        addInstallation() {
            this.user.installations.push({
                name: "",
                id: 0
            })
        },
        deleteInstallation(counter, id) {
            this.$store.dispatch("installations/deleteInst", id).then(
                this.user.installations.splice(counter, 1)
            );
        },
        setInstallation(value) {
            if (value.some(item => item === "moderator")) {
                this.isModbox = true
            } else {
                this.isModbox = false
            }
        },

        getuser(id) {
            this.isOpen = true
            this.user = this.$store.state.admin.users.find(
                (x) => x.id == this.id
            );
        }
    }
};
</script>

<style scoped>
label {
    display: block;
    margin-top: 10px;
}

.card-container.card {
    max-width: 350px !important;
    padding: 40px 40px;
}

.card {
    background-color: #f7f7f7;
    padding: 20px 25px 30px;
    margin: 0 auto 25px;
    margin-top: 50px;
    -moz-border-radius: 2px;
    -webkit-border-radius: 2px;
    border-radius: 2px;
    -moz-box-shadow: 0px 2px 2px rgba(0, 0, 0, 0.3);
    -webkit-box-shadow: 0px 2px 2px rgba(0, 0, 0, 0.3);
    box-shadow: 0px 2px 2px rgba(0, 0, 0, 0.3);
}

.profile-img-card {
    width: 96px;
    height: 96px;
    margin: 0 auto 10px;
    display: block;
    -moz-border-radius: 50%;
    -webkit-border-radius: 50%;
    border-radius: 50%;
}

.spb {
    margin-bottom: 2rem;
}



.modal-mask {
    position: fixed;
    z-index: 9998;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(255, 255, 255, 0.7);
    transition: opacity .3s ease;
}

.modal-container {

    width: 300px;
    margin: 40px auto 0;
    padding: 20px 30px;
    background-color: #fff;
    border-radius: 2px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, .33);
    transition: all .3s ease;
    font-family: Helvetica, Arial, sans-serif;
    width: 50%;
    top: 0;
    left: 0;
}

/*
 * The following styles are auto-applied to elements with
 * transition="modal" when their visibility is toggled
 * by Vue.js.
 *
 * You can easily play with the modal transition by editing
 * these styles.
 */

.modal-enter {
    opacity: 0;
}

.modal-leave-active {
    opacity: 0;
}

.modal-enter .modal-container,
.modal-leave-active .modal-container {
    -webkit-transform: scale(1.1);
    transform: scale(1.1);
}

.bootbox-close-button {
    display: flex;
    align-items: right;
    justify-content: right;
}

.cu {
    cursor: pointer;
    padding: 1rem 0 1rem;
}

.cu:hover {
    color: #007bff;
}

.inst button {
    font-size: 16px;
    background: rgb(64, 179, 140);
    padding: 0.4rem .4rem;
    text-align: center;
    border: none;
    cursor: pointer;
    border-radius: 4px;
    color: #fff;
}
</style>
