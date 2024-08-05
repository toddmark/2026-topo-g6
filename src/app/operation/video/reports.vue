<template>
  <div class="container health-reports-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="queryReports"
        >
          <template #headers>
            <hite-button @click="batchDelReports" permission="video:report:del"
              >删除</hite-button
            >
          </template>
          <template slot-scope="scope" slot="row">
            <span
              :class="changeStatusColor(scope.row.progress)"
              v-if="scope.column.name === 'progress'"
            >
              <hite-enum
                :value="scope.row.progress"
                :options="scope.column.options"
              ></hite-enum>
            </span>
            <template v-if="scope.column.name === 'label'">
              <span
                class="router-link"
                v-if="scope.row.progress === 1"
              >
                <span @click="viewReport(scope.row)">{{ scope.row.label }}</span>
              </span>
              <span
                v-if="scope.row.progress !== 1"
              >
                <span>{{ scope.row.label }}</span>
              </span>
            </template>
            <template v-if="scope.column.name === 'ruleName'">
              <span
                class="router-link"
              >
                <span @click="viewRule(scope.row)">{{ scope.row.ruleName }}</span>
              </span>
            </template>
          </template>
        </hite-main-table>
        <hite-beeper
          type="websocket"
          topics="camera_inspect_record"
          @beep="refreshData"
        ></hite-beeper>
      </div>
    </div>
  </div>
</template>

<script src="./reports.js"></script>

<style lang="scss">
.health-reports-container {
  .succeed {
    color: #339f28 !important;
  }

  .failed {
    color: #fc3c3c !important;
  }

  .executing {
    color: #f2ae00 !important;
  }

  .router-link {
    display: block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    color: #18afff;
    cursor: pointer;
  }
}
</style>
