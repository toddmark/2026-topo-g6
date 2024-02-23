<template>
  <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage" :readonly="true" >
    <template #headers>
      <hite-button @click="$refs.table.reloadData()">刷新</hite-button>
    </template>
  </hite-main-table>
</template>

<script src="./resourceList.js">
</script>