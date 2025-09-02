<template>
  <div class="subnet-table">
    <hite-main-table
      v-model="tableConfig"
      ref="table"
      :page="page"
      :immediate="false"
      @load="loadPage"
    >
      <template #headers>
        <hite-button key="add" @click="openAddDialog">新增子网</hite-button>
        <hite-button key="del" @click="batchDel">删除</hite-button>
      </template>
      <template v-slot:row="data">
        <template v-if="data.column.name == 'subnet'">
          <a
            v-if="data.row.subnet"
            @click="() => handleSubnetClick(data)"
            style="color: #18afff"
          >
            {{ data.row.subnet }}
          </a>
          <span v-else style="color: var(--basic-font-color)">--</span>
        </template>
        <template v-else-if="data.column.name == 'scanning'">
          <template v-if="typeof data.row.scanning === 'boolean'">
            <div :class="getScanStatusCls(data)">
              <span>{{ data.row.scanning ? "开启" : "关闭" }}</span>
            </div>
          </template>
          <template v-else>-</template>
        </template>
        <template v-else-if="data.column.name == 'whitelisted'">
          <div :class="data.row.whitelisted ? 'green-column' : 'red-column'">
            {{ data.row.whitelisted ? "是" : "否" }}
          </div>
        </template>
        <div v-else-if="data.column.name == 'onlineRate'">
          <div v-if="data.row.scanning" class="progress-container">
            <hite-progress
              :stroke-width="14"
              :percentage="getPercentage(data.row[data.column.name])"
            ></hite-progress>
          </div>
          <hite-cell-tooltip v-else value="" />
        </div>
        <div
          v-else-if="
            ['onlineCount', 'offlineCount', 'unknownCount'].includes(
              data.column.name
            )
          "
        >
          <hite-cell-tooltip
            :value="data.row.scanning ? data.row[data.column.name] : ''"
          />
        </div>
      </template>
    </hite-main-table>
    <AddSubnetDialog
      v-if="addDialogVisible"
      :visible="addDialogVisible"
      :node="node"
      @close="closeAddDialog"
    />
    <hite-beeper
      type="timer"
      :timeout="10"
      @beep="emitRefresh"
    ></hite-beeper>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.subnet-table {
  height: 100%;
  padding: 8px 8px 0;
}

.progress-container {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
