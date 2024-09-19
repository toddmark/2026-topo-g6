<template>
  <div class="subnet-c-list">
    <hite-main-table
      v-model="tableConfig"
      ref="table"
      :page="page"
      @load="loadPage"
    >
      <template #headers>
        <hite-button
          key="exportResource"
          :loading="exportResourceLoading"
          @click="exportResource"
          >导出</hite-button
        >
        <upload-excel
          class="import-btn"
          key="importResourceExcel"
          :onSuccess="importSuccess"
        >
          <hite-button :loading="importResourceLoading" key="importResource"
            >导入</hite-button
          >
        </upload-excel>
        <hite-button
          class="ip-allocation"
          key="ipAllocation"
          @click="batchAllocate"
          >IP分配</hite-button
        >

        <scan-tip :node="node" :ifOpenAutoScan="ifOpenAutoScan"></scan-tip>
      </template>
      <template v-slot:row="data">
        <template v-if="data.column.name == 'ipStatus'">
          <template v-if="data.row.ipStatus">
            <div :class="getStatusCls(data)">
              <hite-enum
                :value="data.row.ipStatus"
                enum="ip_monitor_status"
              ></hite-enum>
            </div>
          </template>
          <template v-else>-</template>
        </template>
        <template v-else-if="data.column.name == 'whitelisted'">
          <div :class="data.row.whitelisted ? 'green-column' : 'red-column'">
            {{ data.row.whitelisted ? "是" : "否" }}
          </div>
        </template>
        <template v-if="data.column.name == 'resourceLabel'">
          <hite-tooltip
            effect="dark"
            :content="data.row.resourceLabel"
            placement="top-start"
          >
            <span
              style="
                display: inline-block;
                width: 100%;
                overflow: hidden;
                white-space: nowrap;
                text-overflow: ellipsis;
                vertical-align: middle;
              "
            >
              <a
                v-if="
                  data.row.metaClass &&
                  !['ipDevice', 'unknownSwitch'].includes(data.row.metaClass)
                "
                @click="() => handleResourceLabelClick(data)"
                style="color: #18afff"
              >
                {{ data.row.resourceLabel }}
              </a>
              <span v-else style="color: var(--basic-font-color)">{{
                data.row.resourceLabel || "--"
              }}</span>
            </span>
          </hite-tooltip>
        </template></template
      >
    </hite-main-table>
    <import-dialog
      v-if="importDialogConfig.visible"
      :visible="importDialogConfig.visible"
      :list="importDialogConfig.list"
      @close="closeImportDialog"
    ></import-dialog>
    <ip-allocate-dialog
      v-if="ipAllocateDialogConfig.visible"
      :visible="ipAllocateDialogConfig.visible"
      :list="ipAllocateDialogConfig.list"
      @close="closeIpAllocateDialog"
    ></ip-allocate-dialog>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.subnet-c-list {
  padding: 8px 8px 0;
  height: 100%;
}

.tips {
  margin-right: 8px;
}

.manual-scan {
  color: var(--left-menu-item-active-color);
  display: inline-block;
  padding: 0;
  height: 19px !important;
  line-height: 19px;
  float: none !important;
}

.import-btn {
  float: left;
  margin-left: 4px;
}

.ip-allocation {
  margin-left: 4px;
}

.unknown-column {
  color: #467fee;
}
</style>
