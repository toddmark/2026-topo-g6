<template>
  <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage" @selectionChange="onSelectionChange">
  </hite-main-table>
</template>

<script src="./pick.js">
</script>
