<template>
  <div class="container notification-method">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-button permission="monitor:noticeMethod:add" @click="add">新增</hite-button>
            <hite-button permission="monitor:noticeMethod:del" @click="batchDelete">删除</hite-button>
          </template>
          <template v-slot:row="data">
            <span
              v-if="data.column.name === 'enable'"
              :class="getEnableColor(data.row.enable)"
            >
              {{ data.row.enable ? "启用" : "停用" }}
            </span>
            <template v-if="data.column.name == 'ipStatus'">
              <div
                :class="
                  data.row.ipStatus === '1' ? 'green-column' : 'red-column'
                "
              >
                <hite-enum
                  :value="data.row.ipStatus"
                  enum="ip_monitor_status"
                ></hite-enum>
              </div>
            </template>
            <template v-if="data.column.name == 'noticeMethod'">
              <span>{{
                noticeMethod2CN({ noticeMethod: data.row.noticeMethod })
              }}</span>
            </template>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-beeper
      type="websocket"
      topics="notice_method_config"
      @beep="refresh"
    ></hite-beeper>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>
