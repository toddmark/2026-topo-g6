<template>
  <hite-main-table
    ref="table"
    v-model="tableConfig"
    :page="page"
    :searchBar="false"
    :immediate="false"
  />
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.right-resource-dialog {
  .dialog-wrapper {
    padding: 16px;
  }
}
</style>
