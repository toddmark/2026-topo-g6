<template>
  <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage" :readonly="true" >
    <template #headers>
    </template>
  </hite-main-table>
</template>

<script src="./resourceList.js">
</script>