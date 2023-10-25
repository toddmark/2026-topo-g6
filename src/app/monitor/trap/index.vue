<template>
  <div class="container trap-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="queryTrapList">
          <template #headers>     
            <hite-button type="primary" @click="batchDelTrap">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .trap-container {
    
  }
</style>