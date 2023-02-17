<template>
  <div class="container dataSource-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getDataSourceList">
          <template #headers>     
            <hite-button type="primary" @click="addDataSource">新增</hite-button>
            <hite-button type="primary" @click="batchDelDataSource">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .dataSource-container {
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
    
    .table_first {
        color: #1890FF;
    }
    
  }
</style>