<template>
  <div class="container monitor-device">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          v-if="tableConfig"
          ref="table"
          v-model="tableConfig"
          :page="page"
          :immediate="false"
          @load="loadPage"
        >
          <template v-slot:row="data">
            <hite-enum
              v-if="data.column.name === 'workingState'"
              :class="getWorkingStateColor(data.row.workingState)"
              :value="data.row.workingState"
              :enum="data.column.parameters.enum"
            ></hite-enum>
            <template v-if="data.column.name == 'hostId'">
              <hite-tooltip
                effect="dark"
                :content="data.row.hostLabel"
                placement="top"
              >
                <a
                  @click="() => handleHostClick({ data })"
                  class="report-name-cell"
                  style="color: #18afff"
                  v-if="data.row.hostLabel != null && data.row.hostLabel !== ''"
                  >{{ data.row.hostLabel }}</a
                >
                <span v-else>--</span>
              </hite-tooltip>
            </template>
          </template>
        </hite-main-table>
      </div>
    </div>
    <DeviceControlVue ref="deviceControl" />
    <hite-beeper
      type="websocket"
      topics="meta_object_resource_change"
      @beep="refresh"
    ></hite-beeper>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.report-name-cell {
  display: inline-block;
  white-space: nowrap;
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
}
</style>
