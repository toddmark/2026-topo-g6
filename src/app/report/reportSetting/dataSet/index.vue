<template>
  <div class="container dataSet-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getDataSetList">
          <template #headers>     
            <hite-permission-button type="primary" permission="data:set:add" actionName="dataSet" @click="addDataSet">新增</hite-permission-button>
            <hite-permission-button type="primary" permission="data:set:del" actionName="dataSet" @click="batchDelDataSet">删除</hite-permission-button>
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
    
    .table_first {
        color: #1890FF;
    }
    
  }
</style>