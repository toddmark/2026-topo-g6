<template>
  <div>
    <hite-dialog
      title="历史告警"
      :visible.sync="visible"
      width="1200px"
      @close="closeIpTableDialog"
    >
      <div class="dialog-wrapper">
        <hite-main-table
          ref="table"
          :config="tableConfig"
          :page="page"
          :searchBar="false"
          @load="loadPage"
        >
          <template v-slot:row="data">
            <alarm-label v-if="data.column.name === 'alarmLevel'" :value="data.row.alarmLevel"></alarm-label>
              <template v-if="data.column.name === 'indicatorLabel'">
                <hite-cell-tooltip
                  :value="
                    (data.row.indicatorKey != null &&
                    data.row.indicatorKey !== ''
                      ? data.row.indicatorKey.split(':').slice(1).join(':')
                      : '') + data.row.indicatorLabel
                  "
                />
              </template>
          </template>
        </hite-main-table>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeIpTableDialog"
          >关闭</hite-button
        >
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import { getString, tryParse, getObject } from "@/utils/index";
import alarmService from '@/api/monitor/alarmService.js'
import AlarmLabel from '@/app/components/alarm/label';

export default {
  name: "HistoryAlarmDialog",
  components: {
    AlarmLabel
  },

  props: {},

  data() {
    return {
      tableConfig: {
        selectMode: false,
        refresh: {
          topics: "alarm_change",
        },
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (
            column.property == "resourceLabel" ||
            column.property == "detectorLabel"
          ) {
            return { color: "#18AFFF" };
          }
        },
        columns: [
          {
            name: "alarmLabel",
            label: "告警名称",
            width: 140,
            type: "router",
            router: { name: "alarmDetail", params: "id" },
          },
          {
            name: "alarmLevel",
            label: "告警等级",
            type: "template",
            enum: "monitor_detector_level",
            width: 115,
            widthFixed: true,
          },
          {
            name: "indicatorLabel",
            label: "指标名称",
            type: "template",
            width: 100,
          },
          {
            name: "alarmTime",
            label: "告警时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          {
            name: "duration",
            label: "持续时长",
            width: 150,
            widthFixed: true,
            search: false,
            sortable: false,
          },
          {
            name: "recoverTime",
            label: "恢复时间",
            type: Date,
            width: 180,
            widthFixed: true,
            hidden: () => {
              return this.config.alarmStatus == "ALARM";
            },
          },
          {
            name: "recoverReason",
            label: "恢复原因",
            type: "enum",
            enum: "alarm_recover_reason",
            width: 100,
            widthFixed: true,
            hidden: () => {
              return this.config.alarmStatus == "ALARM";
            },
          },
        ],
        sort: { column: "alarmTime", order: "desc" },
      },
      page: [],
      config: {
        alarmType: 'perf',
        alarmStatus: "RECOVER",
        filters: [],
        resourceId: [11425]
      },
      visible: false,
    };
  },
  watch: {},

  created() {},

  methods: {
    openDialog(resourceId) {
      this.resourceId = resourceId;
      const alarmLevel = this.$store.getters.dictionaryInfo[
        "monitor_detector_level"
      ].options.map((option) => parseInt(option.value));
      this.params = {
        resourceId: this.resourceId,
        alarmType: this.$$hiteConfig.topo.config.currAlarmType,
        alarmLevel: alarmLevel,
        showRecentRecoverInterval: false,
      };
      this.visible = true;
    },
    closeIpTableDialog() {
      this.resourceId = null;
      this.visible = false;
    },
    loadPage(config) {
      config.filters = [...config.filters, ...this.config.filters];
      config = { ...this.config, ...config };
      alarmService
        .queryAlarmList(config)
        .then((res) => {
          if (res.status == 200) {
            if (res.data.rows && res.data.rows.length > 0) {
              res.data.rows = res.data.rows.map((item) => {
                this.$set(
                  item,
                  "duration",
                  this.__formatDuration(item.alarmTime, item.recoverTime)
                );

                if (this.currTreeType === "syslog") {
                  const alarmValue = tryParse(item.alarmValue);
                  const _content = getString(alarmValue.content);

                  item._content = _content;
                }

                return item;
              });
            }
            this.page = res.data.rows;
            if (this.currTreeType == "perf") {
              this.tableConfig.total = res.data.total;
            } else if (["trap", "syslog"].includes(this.currTreeType)) {
              this.tableConfigTrapSyslog.total = res.data.total;
            } else if (this.currTreeType == "ip") {
              this.tableConfigIp.total = res.data.total;
            } else if (this.currTreeType == "storm") {
              this.tableConfigNetstorm.total = res.data.total;
            }
            this.isBeeper = true;
          } else {
            this.$errorTip(res.message);
          }
        })
        .finally(() => {
          this.$store.dispatch("app/setAlarmConfirmed", false);
        });
    },
  },
};
</script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 10px 26px 10px 26px;
  ::v-deep .chart-body {
    position: relative;
    min-height: 150px;
  }
}
</style>
