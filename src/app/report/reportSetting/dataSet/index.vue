<template>
  <div class="container dataSet-container">
    <div class="main-wrapper">
      <div class="btns-wrapper">
      </div>
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getDataSetList">
          <template #headers>     
            <hite-button type="primary" @click="addDataSet">新增</hite-button>
            <hite-button type="primary" @click="batchDelDataSet">删除</hite-button>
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
    .btns-wrapper {
      padding-bottom: 12px;
      display: flex;
      .search-wrapper {
        display: flex;
        align-items: center;
        .el-icon {
          border: 1px solid #495778;
          padding: 5px;
          margin: 0 5px;
        }
      }
    }
    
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