<template>
<div class="container">
    <Navigation></Navigation>
    <header class="jumbotron">
        <h3>{{content}}</h3>
    </header>
</div>
</template>

<script>
import UserService from '../services/user.service';
import Navigation from '@/views/Navigation';

export default {
    name: 'Moderator',
    data() {
        return {
            content: ''
        };
    },
    mounted() {
        UserService.getModeratorBoard().then(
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
        'Navigation': Navigation
    }
};
</script>
