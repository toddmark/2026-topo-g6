<template>
  <div class="container dataSet-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getDataSetList">
          <template #headers>     
            <hite-button type="primary" permission="report:dataSet:add" @click="addDataSet">新增</hite-button>
            <hite-button type="primary" permission="report:dataSet:del" @click="batchDelDataSet">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .dataSet-container {
    
    .node-btns {
      font-size: 16px;
      .btn-icon {
        padding: 3px 3px;
      }
    }
    .dialog-wrapper {
      height: 100%;
      display: flex;
      flex-direction: column;
    }
    
  }
</style>