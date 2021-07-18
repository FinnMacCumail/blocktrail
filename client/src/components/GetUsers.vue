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
                <tbody class="mod">
                    <tr v-for="vals in allusers" v-bind:key="vals.id">
                        <td>{{vals.username}}</td>
                        <td>
                            {{ vals.email }}
                        </td>
                        <td>
                            <div v-for="(roles, index) in vals.roles" :key="index"> 
                                <span v-if="roles==='installer' && checkMod(vals.installations)">
                                    <router-link :to="{ name: 'InstUser', params: { user: `${vals.username}`, id:`${vals.id}` }}">{{roles}}</router-link>
                                </span>
                                <span v-else>
                                    {{roles}}
                                </span>
                            </div>
                        </td>
                        <td>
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
        allusers() {
            return this.$store.state.admin.users;
        }
    },
    components: {
        deleteuser: deleteuser,
        edituser
    },
    methods: {
        checkMod(ins) {
            if (Array.isArray(ins) && ins.length) {
                return true;
            }
        }
    }
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->

<style scoped>
a {
    color: green;
    text-decoration: underline;
}

a:link {
    color: green;
}

/* visited link */
a:visited {
    color: green;
}

/* mouse over link */
a:hover {
    color: #630063;
}

/* selected link */
a:active {
    color: green;
}
</style>
