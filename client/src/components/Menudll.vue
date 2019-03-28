<template>
  <div class="row">
    <div class="col">
      <div class="dropdown">
        <button
          class="btn btn-secondary dropdown-toggle"
          type="button"
          id="dropdownMenuButton"
          data-toggle="dropdown"
          aria-haspopup="true"
          aria-expanded="false"
        >mftm Database options</button>
        <div class="dropdown-menu" aria-labelledby="dropdownMenuButton">
          <a class="dropdown-item" href="/datatables/file-addressed-messages.html">
            File Address
            Messages
          </a>
          <a class="dropdown-item" href="/datatables/index.html">
            Unique
            Coinbase
            Messages
          </a>
          <a class="dropdown-item" href="/datatables/unique-address-messages.html">
            Unique Address
            Messages
          </a>
          <a
            class="dropdown-item"
            href="/datatables/unique-op-return-address-messages.html"
          >Unique Op-return Address Messages</a>
          <a class="dropdown-item" href="/datatables/gallery.htm">Image Gallery</a>
          <a class="dropdown-item active" href="/datatables/search.htm">Blockchain search</a>
          <a class="dropdown-item" href="/datatables/showddbc.htm">List Channels</a>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "Menudll"
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>

</style>