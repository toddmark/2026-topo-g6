<template>
  <div class="container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="queryList"
        >
          <template #headers>
            <hite-button @click="exportList">导出</hite-button>
            <hite-button @click="batchDel">删除</hite-button>
          </template>
          <template slot-scope="scope" slot="row">
            <span
              v-if="scope.column.name == 'status'"
              :class="changeStatusColor(scope.row.status)"
            >
              <hite-enum
                :value="scope.row.status"
                :options="scope.column.options"
              ></hite-enum>
            </span>
            <span v-if="scope.column.name == 'resourceLabel'">
              <a
                style="color: #18afff"
                @click="() => handleResourceClick(scope)"
              >
                {{ scope.row.resourceLabel }}
              </a>
            </span>
          </template>
        </hite-main-table>
        <hite-beeper
          type="websocket"
          topics="health_rule_change"
          @beep="refreshData"
        ></hite-beeper>
      </div>
    </div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>
./configDetails.js./configDetails.js
