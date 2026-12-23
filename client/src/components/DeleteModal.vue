<template>
<div>
    <transition name="modal">
         <div class="modal-mask" @click="handleClick()" v-if="isOpen">
             <div class="modal-container" @click.stop>
                <div class="modal-content">
                    <div class="modal-body">
                        <button type="button" class="bootbox-close-button close" aria-hidden="true" style="margin-top: -10px;" @click="handleClick()">×</button>
                        <div class="bootbox-body">Do you want to delete this message? </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-light" @click="handleClick()">Cancel</button>
                        <button type="button" class="btn btn-primary" @click="deletemesage(mid)">OK</button>
                    </div>
                </div>
            </div>
        </div>
    </transition>
    <a href="#">
        <font-awesome-icon icon="trash-alt" aria-hidden="true"  @click="toTop()" /></a>
</div>
</template>

<script>
export default {
    name: "deletemodal",
    data: function () {
        return {
            isOpen: false
        };
    },
    props: {
        mid: {
            type: Number,
            required: false,
        }
    },
    methods: {
        deletemesage(val) {
            this.$store.dispatch("admin/deletetts", val);
            this.isOpen = false
            //this.$router.push("/admin") 
        },
         handleClick() {
            this.isOpen = false;
            this.$scrollTo('#' + 'r' + this.mid, 500, {
                container: 'body'
            });
        },
        toTop() {
            this.$scrollTo('#gb', 500, {
                container: 'body'
            });
            this.isOpen = true;
        }
    },
    mounted() {
        document.addEventListener("keydown", (e) => {
            if (this.isOpen && e.keyCode == 27) {
                this.isOpen = false;
            }
        });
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
    background-color: #fff;
    border-radius: 2px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, .33);
    transition: all .3s ease;
    font-family: Helvetica, Arial, sans-serif;
    top: 0;
    left: 0;
}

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
</style>
