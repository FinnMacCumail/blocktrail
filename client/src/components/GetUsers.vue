<template>
<div>
    <div class="row">
        <div class="table-row header">
            <div class="wrapper text-4">
                <div class="wrapper text-2">
                    <div class="text">Username</div>
                    <div class="text">Email</div>
                    <div class="text">Roles</div>
                </div>
                <div class="wrapper text-2">
                    <div class="text">Edit</div>
                    <div class="text">Delete</div>
                </div>
            </div>
        </div>
    </div>
    <div class="table-row" v-for="vals in allusers" v-bind:key="vals.id">
        <div class="wrapper text-4">
            <div class="wrapper text-2">
                <div class="text">{{vals.username}}</div>
                <div class="text"> {{ vals.email }}</div>
                <div class="text ts">
                    <div v-for="(roles, index) in vals.roles" :key="index">
                        <span v-if="roles==='coordinator' && checkMod(vals.installations)">
                            <router-link :to="{ name: 'InstUser', params: { user: `${vals.username}`, id:`${vals.id}` }}">{{roles}}</router-link>
                        </span>
                        <span v-else>
                            {{roles}}
                        </span>
                    </div>
                </div>
            </div>
            <div class="wrapper text-2">
                <div class="text">
                    <edituser :id="vals.id"></edituser>
                </div>
                <div class="text">
                    <deleteuser :id="vals.id">
                    </deleteuser>
                </div>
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

/* //////////////// responsive table styling ////////////////////////// */
/*
 * Define the widths: play around with these to get a best fit.
 */
/*
 * Basic styles, good for a large display. Everything fits in
 * one row, no wrapping. All text based cells grow equally.
 */
.table-row {
    display: flex;
    display: -webkit-flex;
    flex-direction: row;
    -webkit-flex-direction: row;
    flex-wrap: no-wrap;
    -webkit-flex-wrap: no-wrap;
    width: 100%;
    /* padding-left: 15px; */
    padding-right: 15px;
}

.wrapper {
    display: flex;
    display: -webkit-flex;
    flex-direction: row;
    -webkit-flex-direction: row;
    flex-grow: 0;
    -webkit-flex-grow: 0;
}

.text-4,
.text-2,
.text {
    flex-grow: 1;
    -webkit-flex-grow: 1;
}

.text {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    padding-right: 20px;
}

.text {
    width: 180px;
}

.num {
    width: 80px;
    text-align: right;
}

.text.ts {
        padding-bottom: .8rem;
    }

/*
 * Media queries: optimize for different screen widths.
 */
@media all and (max-width: 1100px) {

    .text-2,
    .num-2 {
        flex-direction: column;
        -webkit-flex-direction: column;
    }

    .text-2 div,
    .num-2 div {
        flex-grow: 0;
        -webkit-flex-grow: 0;
        width: 100%;
    }

    .text-2 {
        width: 180px;
    }

    .num-2 {
        width: 80px;
    }

    .text.ts {
        padding-top: 1rem;
    }
}

@media all and (max-width: 580px) {

    .text-4,
    .num-4 {
        flex-direction: column;
        -webkit-flex-direction: column;
    }

    .text-4 div,
    .num-4 div {
        flex-grow: 0;
        -webkit-flex-grow: 0;
        width: 100%;
    }

    .text-4 {
        width: 180px;
    }

    .num-4 {
        width: 80px;
    }

    
}

@media all and (max-width: 320px) {
    .table-row {
        flex-direction: column;
        -webkit-flex-direction: column;
    }

    .table-row div {
        flex-grow: 0;
        -webkit-flex-grow: 0;
        width: 100%;
    }

    .num {
        text-align: left;
    }
}

/*
 * General good-look styles, not mandatory.
 */
/* body {
  font-size: 20px;
} */
.table-row {
    border-bottom: 2px solid #e0e0e0;
    border-collapse: collapse;
    padding-top: 5px;
}

.table-row.header {
    background-color: #FFEEDB;
    font-weight: bold;
    padding-left:1rem;
    padding-top: 8px;
    padding-bottom: 8px;
}

/* Some borders to show the behaviour. Uncomment to see it in action */
/*
.text-2, .num-2 {
  border: 1px solid green;
  padding: 2px;
  margin: 2px;
}

.text-4, .num-4 {
  border: 1px solid red;
  margin: 2px;
}
*/
</style>
