<template>
  <hite-dialog
    :visible="visible"
    :title="title"
    width="80%"
    height="80%"
    @close="handleClose"
  >
    <div class="lldp-neighbor-discovery-container">
      <Topograph />
    </div>
  </hite-dialog>
</template>

<script src="./index.js"> </script>

<style lang="scss" scoped>
.lldp-neighbor-discovery-container {
  width: 100%;
  height: 100%;
  position: relative;
}
</style>
