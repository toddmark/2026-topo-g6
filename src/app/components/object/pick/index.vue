<template>
  <hite-main-table ref="table" v-if="frameLoaded" v-model="tableConfig" :page="page" @load="loadPage" @selectionChange="selectChange">
  </hite-main-table>
</template>

<script src="./index.js">
</script>
