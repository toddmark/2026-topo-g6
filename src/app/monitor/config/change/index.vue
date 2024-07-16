<template>
  <div class="container">
    <div class="main-wrapper">
      <div v-if="exportData.exporting" class="progress-container">
        <hite-progress
          :stroke-width="4"
          :percentage="exportData.percentage"
        ></hite-progress>
      </div>
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="queryList"
        >
          <template #headers>
            <hite-button :loading="exportData.exporting" @click="exportList"
              >导出</hite-button
            >
            <hite-button permission="configBackup:log:del" @click="batchDel"
              >删除</hite-button
            >
          </template>
          <template slot-scope="scope" slot="row">
            <span v-if="scope.column.name == 'resourceLabel'">
              <a
                v-if="__isNotEmpty(scope.row.resourceLabel)"
                style="color: #18afff"
                @click="() => handleResourceClick(scope)"
              >
                {{ scope.row.resourceLabel }}
              </a>
              <span v-else>--</span>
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
    <MonacoDiffShot
      v-if="exportData.ifShowDiffShot"
      ref="monacoDiffShot"
      :sourceContent="exportData.sourceContent"
      :targetContent="exportData.targetContent"
      :sourceTitle="exportData.sourceTitle"
      :targetTitle="exportData.targetTitle"
      :fileName="exportData.fileName"
      @expored="diffShotExpored"
    />
    <hite-beeper
      type="websocket"
      topics="config_update_log_change"
      @beep="refreshData"
    ></hite-beeper>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.progress-container {
  padding-bottom: 8px;
}
</style>
