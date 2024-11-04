<template>
  <div class="container north-interface-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadTable"
        >
          <template v-slot:row="scope">
            <hite-placeholder
              v-if="scope.column.name == 'plan.label'"
              :value="scope.row.plan.label"
              use-default-slot
            >
              <el-link
                :underline="false"
                type="primary"
                @click="showDiscoveryParamsDialog(scope.row)"
              >
                {{ scope.row.plan.label }}
              </el-link>
            </hite-placeholder>
          </template>
        </hite-main-table>
      </div>
    </div>
    <discovery-params-dialog
      v-if="discParamsDlCfg.visible"
      :visible="discParamsDlCfg.visible"
      :data="discParamsDlCfg.data"
      @close="closeDiscoveryParamsDialog"
    ></discovery-params-dialog>
    <!-- <hite-beeper
      type="websocket"
      topics="pipeline_outbound_change"
      @beep="refresh"
    ></hite-beeper> -->
  </div>
</template>

<script src="./index.js"></script>
