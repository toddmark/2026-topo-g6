<template>
  <div class="container trap-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="queryList"
        >
          <template v-slot:row="data">
            <template v-if="data.column.name == 'detectorLabel'">
              <a
                @click="
                  $toPage({
                    name: 'stormSettingPreview',
                    params: {
                      id: data.row.detectorId,
                    },
                  })
                "
                style="color: #18afff"
              >
                {{ data.row.detectorLabel }}
              </a>
            </template>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-beeper
      v-if="isBeeper"
      type="timer"
      :timeout="1"
      @beep="refreshDuration"
    ></hite-beeper>
  </div>
</template>

<script>
import stormAlarmService from "@/api/monitor/netStormSetting.js";

export default {
  name: "trap",
  components: {},
  computed: {},
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "storm_alarm_change"
        },
        columns: [
          {
            name: "alarmLabel",
            label: "告警名称",
            width: 120,
            type: "router",
            router: { name: "netStormDetail", params: "id" },
          },
          // { name: "resourceLabel", label: "资源名称", width:40, type:"template"},
          {
            name: "detectorLabel",
            label: "规则名称",
            width: 80,
            type: "template",
          },
          {
            name: "detectorCount",
            label: "风暴值",
            width: 120,
            type: "enum",
          },
          {
            name: "alarmTime",
            label: "告警时间",
            type: Date,
            width: 180,
          },
          {
            name: "duration",
            label: "持续时长",
            width: 180,
            widthFixed: true,
            search: false,
            sortable: false,
          },
          {
            name: "recoverTime",
            label: "恢复时间",
            type: Date,
            width: 180,
          },
          {
            name: "recoverReason",
            label: "恢复原因",
            type: "enum",
            enum: "alarm_recover_reason",
            width: 180,
            widthFixed: true,
          },
        ],
        sort: { column: "updatedTime", order: "desc" },
      },
      isBeeper: false,
      page: [],
      multipleSelection: [],
    };
  },
  created() {
  },
  methods: {
    queryList(config) {
      stormAlarmService.stormAlarmPage(config).then((res) => {
        if (res.status == 200) {
          if (res.data.rows && res.data.rows.length > 0) {
            res.data.rows.forEach((item) => {
              this.$set(
                item,
                "duration",
                this.__formatDuration(item.alarmTime, item.recoverTime)
              );
            });
          }
          this.isBeeper = true;
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      });
    },
    refreshDuration() {
      if (this.page && this.page.length > 0) {
        this.page.forEach((item) => {
          item.duration = this.__formatDuration(
            item.alarmTime,
            item.recoverTime
          );
        });
      }
    },
    delSyslog(row) {
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          // syslogSettingService.deleteSyslog([row.id]).then((res) => {
          //   if (res.status === 200) {
          //     this.$deleteInfo(res.data);
          //     this.$refs.table.reloadData();
          //   } else {
          //     this.$message({
          //       message: "删除失败:" + res.message,
          //       type: "error",
          //     });
          //   }
          // });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    batchDelTrap() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.multipleSelection = selection.map((item) => item.id);
        // syslogSettingService
        //   .deleteSyslog(this.multipleSelection)
        //   .then((res) => {
        //     if (res.status === 200) {
        //       this.$deleteInfo(res.data);
        //       this.$refs.table.reloadData();
        //     } else {
        //       this.$message({
        //         message: "删除失败:" + res.message,
        //         type: "error",
        //       });
        //     }
        //   })
        //   .catch(() => {
        //     this.$message({
        //       type: "info",
        //       message: "已取消操作",
        //     });
        //   });
      });
    },
  },
};
</script>

<style lang="scss">
.trap-container {
}
</style>
