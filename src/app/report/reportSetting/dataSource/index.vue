<template>
  <div class="container dataSource-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getDataSourceList">
          <template #headers>     
            <hite-permission-button type="primary" permission="report:dataSource:add" @click="addDataSource">新增</hite-permission-button>
            <hite-permission-button type="primary" permission="report:dataSource:del" @click="batchDelDataSource">删除</hite-permission-button>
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