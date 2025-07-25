<template>
  <hite-dialog
    class="session-sum-dialog"
    :visible.sync="visible"
    title="会话统计"
    width="1000px"
    top="10vh"
    @close="closeDialog"
  >
    <div class="session-sum-content">
      <hite-form class="session-sum-form" ref="form" label-width="40px">
        <hite-row :span="24" :gutter="20">
          <hite-col :span="24">
            <hite-form-item label="时间" key="timepicker">
              <el-date-picker
                v-model="form.timeRange"
                @change="timeRangeChange"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="yyyy-MM-dd HH:mm:ss"
                :picker-options="pickerOptions"
                class="date-picker"
                :clearable="false"
              >
              </el-date-picker>
              <hite-button @click="checkLoginSum"> 查询 </hite-button>
            </hite-form-item>
          </hite-col>

          <hite-col :span="24">
            <hite-collapse>
              <hite-collapse-item name="1">
                <template slot="title">
                  用户登录总时长<!--
                --><template v-if="totalTimeCount"
                    ><!--
                -->：{{ totalTimeCount }}
                  </template>
                </template>
                <hite-static-table
                  :config="loginTimeCountTableConfig"
                  :value="loginTimeCountTable"
                >
                </hite-static-table>
              </hite-collapse-item>
              <hite-collapse-item name="2">
                <template slot="title">
                  用户登录总次数<!--
                  --><template v-if="totalTimesCount"
                    ><!--
                  -->：{{ totalTimesCount }}
                  </template>
                </template>
                <hite-static-table
                  :config="loginTimesTableConfig"
                  :value="loginTimesTable"
                >
                </hite-static-table>
              </hite-collapse-item>
              <hite-collapse-item title="登录时长Top 5" name="3">
                <hite-static-table
                  :config="loginTimeCountTableConfig"
                  :value="loginTimeCountTableTop5"
                >
                </hite-static-table>
              </hite-collapse-item>
              <hite-collapse-item title="登录次数Top 5" name="4">
                <hite-static-table
                  :config="loginTimesTableConfig"
                  :value="loginTimesTableTop5"
                >
                </hite-static-table>
              </hite-collapse-item>
              <hite-collapse-item title="操作Top 10" name="5">
                <hite-static-table
                  :config="operateTableConfig"
                  :value="operateTable"
                >
                </hite-static-table>
              </hite-collapse-item>
              <hite-collapse-item title="登录IP" name="6">
                <hite-static-table
                  :config="loginIpSummaryTableConfig"
                  :value="loginIpSummaryTable"
                >
                </hite-static-table>
              </hite-collapse-item>
            </hite-collapse>
          </hite-col>
        </hite-row>
      </hite-form>
    </div>
    <span slot="footer" class="dialog-footer">
      <hite-button type="default" @click="closeDialog">关闭</hite-button>
    </span>
  </hite-dialog>
</template>

<script>
import auditService from "@/api/systemSetting/audit/auditService";
import moment from "moment";

export default {
  data() {
    const currentSumMonth = moment().daysInMonth();
    const month1 = moment().date(1).format("yyyy-MM-DD 00:00:00");
    const month30 = moment()
      .date(moment().date())
      .format("yyyy-MM-DD HH:mm:ss");
    return {
      visible: false,
      form: {
        timeRange: [month1, month30],
      },
      pickerOptions: {
        disabledDate(time) {
          const todayEnd = new Date();
          todayEnd.setHours(23, 59, 59, 999); // 设置为当天最后一刻
          return time.getTime() > todayEnd.getTime();
        },
      },
      loginTimeCountTable: [],
      loginTimeCountTableConfig: {
        selectMode: false,
        columns: [
          { name: "account", label: "用户名", width: 120 },
          { name: "timeCount", label: "登录时长" },
        ],
      },
      loginTimesTable: [],
      loginTimesTableConfig: {
        selectMode: false,
        columns: [
          { name: "account", label: "用户名", width: 120 },
          { name: "times", label: "登录次数" },
        ],
      },
      operateTable: [],
      operateTableConfig: {
        selectMode: false,
        columns: [
          { name: "module", label: "模块+动作", width: 120 },
          { name: "act", label: "次数" },
        ],
      },
      loginIpSummaryTable: [],
      loginIpSummaryTableConfig: {
        selectMode: false,
        columns: [
          { name: "loginIP", label: "登录过的IP", width: 120 },
          { name: "loginCount", label: "登录过的账号" },
        ],
      },
    };
  },
  computed: {
    loginTimesTableTop5() {
      return JSON.parse(JSON.stringify(this.loginTimesTable)).splice(0, 5);
    },
    loginTimeCountTableTop5() {
      return JSON.parse(JSON.stringify(this.loginTimeCountTable)).splice(0, 5);
    },
    totalTimeCount() {
      const allTime = this.loginTimeCountTable.reduce((acc, cur) => {
        return acc + cur.time;
      }, 0);
      return this.convertSeconds(allTime);
    },

    totalTimesCount() {
      const allCount = this.loginTimesTable.reduce((acc, cur) => {
        return acc + cur.times;
      }, 0);
      return allCount;
    },
  },
  mounted() {},
  methods: {
    convertSeconds(seconds) {
      seconds = Math.round(seconds / 1000);
      var days = Math.floor(seconds / 86400);
      var hours = Math.floor((seconds % 86400) / 3600);
      var minutes = Math.floor((seconds % 3600) / 60);
      var remainingSeconds = seconds % 60;
      let result = "";
      if (days > 0) {
        result += days + "天";
      }
      if (hours > 0) {
        result += hours + "小时";
      }
      if (minutes > 0) {
        result += minutes + "分钟";
      }
      if (remainingSeconds > 0) {
        result += remainingSeconds + "秒";
      }
      return result;
    },

    clearTable() {
      this.loginTimesTable = [];
      this.loginTimeCountTable = [];
      this.operateTable = [];
      this.loginIpSummaryTable = [];
    },

    closeDialog() {
      this.visible = false;
      this.clearTable();
    },

    getSessionSum() {
      this.clearTable();

      auditService
        .sessionReport(
          moment(this.form.timeRange[0]).valueOf(),
          moment(this.form.timeRange[1]).valueOf()
        )
        .then((res) => {
          if (res.status === 200) {
            if (res.data) {
              const {
                loginTimeCount,
                loginTimes,
                operationTopN,
                loginIpSummary,
              } = res.data;
              if (loginTimeCount) {
                for (let key in loginTimeCount) {
                  this.loginTimeCountTable.push({
                    account: key,
                    timeCount: this.convertSeconds(loginTimeCount[key]),
                    time: loginTimeCount[key],
                  });
                }
                this.loginTimeCountTable.sort((a, b) => b.time - a.time);
              }

              if (loginTimes) {
                for (let key in loginTimes) {
                  this.loginTimesTable.push({
                    account: key,
                    times: loginTimes[key],
                  });
                  this.loginTimesTable.sort((a, b) => b.times - a.times);
                }
              }

              if (operationTopN) {
                for (let key in operationTopN) {
                  this.operateTable.push({
                    module: key,
                    act: operationTopN[key],
                  });
                }
              }

              if (loginIpSummary) {
                for (let key in loginIpSummary) {
                  this.loginIpSummaryTable.push({
                    loginIP: key,
                    loginCount: loginIpSummary[key].join(","),
                  });
                }
              }
            }
          }
        });
    },

    showDialog() {
      this.visible = true;
      this.form.timeRange[0] = moment()
        .date(moment().date())
        .subtract(1, "months")
        .format("yyyy-MM-DD HH:mm:ss");

      this.form.timeRange[1] = moment()
        .date(moment().date())
        .format("yyyy-MM-DD HH:mm:ss");

      this.getSessionSum();
    },

    timeRangeChange(val) {
      if (val) {
        if (val[0] == val[1]) {
          this.$errorTip("时间范围不能选择同一时间点");
          this.form.timeRange = "";
        } else {
        }
      } else {
      }
    },
    checkLoginSum() {
      this.getSessionSum();
    },
  },
};
</script>

<style lang="scss" scoped>
.session-sum {
  &-content {
    height: 600px;
    overflow-y: scroll;
    .date-picker {
      width: 400px;
    }
    .total-text {
      padding-left: 20px;
    }
  }
  &-form {
    padding: 10px;
  }
}
</style>
