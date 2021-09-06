<template>
<div>
    <transition name="modal-content">
        <div v-if="isOpen">
            <div class="overlay" @click.self="isOpen = false;">

                <!-- <button type="button" class="btn btn-warning">Cancel</button> || 
            <button type="button" class="btn btn-danger">Delete</button> -->
                <div class="modal-content">
                    <div class="modal-body">
                        <button type="button" class="bootbox-close-button close" aria-hidden="true" style="margin-top: -10px;" @click.self="isOpen = false;">×</button>
                        <div class="bootbox-body">Do you want to delete this User? </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-light" @click.self="isOpen = false;">Cancel</button>
                        <button type="button" class="btn btn-primary" @click="deleteuser(id)">OK</button>
                    </div>
                </div>
            </div>
        </div>
    </transition>
    <div class="cu">
        <font-awesome-icon icon="trash-alt" aria-hidden="true" @click="isOpen = !isOpen;" />
    </div>
</div>
</template>

<script>
export default {
    name: "deleteuser",
    data: function () {
        return {
            isOpen: false
        };
    },
    props: {
        id: {
            type: Number,
            required: false,
        }
    },
    methods: {
        deleteuser(val) {
            this.$store.dispatch("admin/deleteuser", val);
            this.isOpen = false
        }
    }
};
</script>

<style scoped>
.modal-content {
    width: 500px;
    margin: 0px auto;
    padding: 20px;
    background-color: #fff;
    border-radius: 2px;
    box-shadow: 0 2px 8px 3px;
    transition: all 0.2s ease-in;
    font-family: Helvetica, Arial, sans-serif;
}

.fadeIn-enter {
    opacity: 0;
}

.fadeIn-leave-active {
    opacity: 0;
    transition: all 0.2s step-end;
}

.fadeIn-enter .modal-content,
.fadeIn-leave-active.modal-content {
    transform: scale(1.1);
}

.overlay {
    position: fixed;
    top: 0;
    left: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
    background: #00000094;
    z-index: 999;
    transition: opacity 0.2s ease;
}

.cu {
    cursor: pointer;
    padding: 1rem 0 1rem;
}

.cu:hover {
    color: #007bff;
}
</style>
