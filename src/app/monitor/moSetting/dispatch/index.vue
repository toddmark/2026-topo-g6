<template>
  <div class="container dispatch-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getDispatchList">
          <template #headers>     
            <hite-button type="primary" permission="report:rule:del" @click="batchDelDispatch">删除</hite-button>
          </template>
          <template v-slot:row="data">
            <hite-enum 
              v-if="data.column.name =='status'"
              :class="getExecStatusColor(data.row.status)"
              :value="data.row.status"
              enum="report_exec_status"
            ></hite-enum>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>