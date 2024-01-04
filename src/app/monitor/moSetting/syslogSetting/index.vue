<template>
  <div class="container trapSetting-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="getSyslogAlarmList"
        >
          <template #headers>
            <hite-button type="primary" @click="popReceiveDialog"
              >接收设置</hite-button
            >
            <hite-button type="primary" @click="addTrapSetting"
              >新增</hite-button
            >
            <hite-button type="primary" @click="batchDelTrapSetting"
              >删除</hite-button
            >
          </template>
          <template v-slot:row="data">
            <span
              v-if="data.column.name === 'enable'"
              :class="getTramAlarmStatusColor(data.row.enable)"
            >
              {{ data.row.enable ? "启用" : "停用" }}
            </span>
            <hite-enum
              v-if="data.column.name === 'level'"
              :class="getLevelStatusColor(data.row.alarmLevel)"
              :value="data.row.alarmLevel"
              enum="monitor_detector_level"
            ></hite-enum>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog
      title="Syslog接收设置"
      :visible.sync="dialogReceiveVisible"
      width="800px"
    >
      <div class="dialog-wrapper">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="100px"
          ref="form"
          class="dialog-form"
        >
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="接收状态">
                <hite-switch
                  v-model="form.enable"
                  active-color="#13ce66"
                  inactive-color="#ff4949"
                >
                </hite-switch>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="保存时间(天)" prop="validity">
                <!-- <el-input-number
                  v-model="form.validity"
                  :min="7"
                  :max="300"
                  controls-position="right"
                ></el-input-number> -->
                <hite-radio-group
                  v-model="form.validity"
                  class="radio-group-validity"
                  enum="monitor_syslog_validity"
                />
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-form-item label="端口" prop="port">
              <hite-select
                v-model="ports"
                :options="portOptions"
                allow-create
                filterable
                default-first-option
                multiple
                placeholder="请选择"
                @change="changePortOptions"
              ></hite-select>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="管理IP" prop="ip">
              <hite-ip-range v-model="ips" :multiple="true"></hite-ip-range>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="等级" prop="level">
              <el-checkbox
                v-model="allLevel"
                label="全选"
                @change="chooseAll('level')"
                :indeterminate="
                  form.level.length > 0 &&
                  form.level.length < levelOptions.length
                "
              ></el-checkbox>
              <el-checkbox-group v-model="form.level" @change="checkLevel">
                <el-row>
                  <el-col
                    :span="6"
                    v-for="(item, index) in levelOptions"
                    :key="item"
                  >
                    <el-checkbox :label="index.toString()"
                      >{{ item }}
                    </el-checkbox>
                  </el-col>
                </el-row>
              </el-checkbox-group>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="类型" prop="type">
              <el-checkbox
                v-model="allType"
                label="全选"
                @change="chooseAll('type')"
                :indeterminate="
                  form.type.length > 0 && form.type.length < typeOptions.length
                "
              ></el-checkbox>
              <el-checkbox-group v-model="form.type" @change="checkType">
                <el-row>
                  <el-col
                    :span="6"
                    v-for="(item, index) in typeOptions"
                    :key="item"
                  >
                    <el-checkbox :label="index.toString()">{{
                      item
                    }}</el-checkbox>
                  </el-col>
                </el-row>
              </el-checkbox-group>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="筛选条件" prop="conditions">
              <conditionTableVue
                @change="changeCondition"
                :data="form.conditions"
              />
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogReceiveVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmReceive">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script >
import syslogSettingService from "@/api/monitor/syslogSettingService.js";
import conditionTableVue from "./conditionTable.vue";
import { syslogLevel, syslogType } from "./constant";

export default {
  name: "syslogSetting",
  components: {
    conditionTableVue,
  },
  computed: {},
  data() {
    return {
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "monitor_syslog_alarm_change",
        },
        columns: [
          {
            name: "label",
            label: "告警规则",
            width: 120,
            type: "router",
            router: { name: "syslogSettingDetail", params: "id" },
          },
          {
            name: "enable",
            label: "状态",
            type: "template",
            options: [
              { value: 1, label: "启用" },
              { value: 0, label: "停用" },
            ],
            width: 80,
          },
          {
            name: "level",
            label: "告警等级",
            type: "template",
            enum: "monitor_detector_level",
            width: 80,
          },
        ],
        operation: {
          width: 150,
          actions: [
            {
              label: "启用",
              icon: "start",
              act: this.enDisableReportRule,
              hide: true,
              validate: (row, index) => {
                return row.enable == false;
              },
            },
            {
              label: "停用",
              icon: "stop",
              act: this.enDisableReportRule,
              hide: true,
              validate: (row, index) => {
                return row.enable == true;
              },
            },
            {
              name: "edit",
              label: "编辑",
              icon: "edit",
              act: this.editRow,
              validate: (row, index) => {
                return row.enable == false;
              },
            },
            {
              label: "删除",
              icon: "delete",
              act: this.deleteRow,
              validate: (row, index) => {
                return row.enable == false;
              },
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      dialogReceiveVisible: false,
      form: {
        enable: false,
        // 保存时间字段使用枚举值（枚举项：1周、1个月<默认>、3个月）
        validity: 31,
        port: "",
        ip: "",
        config: {},
        // 等级默认勾选第一排4个
        level: syslogLevel.slice(0, 4).map((item, index) => index.toString()),
        // 类型默认全部勾选
        type: syslogType.map((item, index) => index.toString()),
        conditions: [],
      },
      ports: [],
      ips: [],
      communitys: [],
      rules: {
        port: [{ required: true, message: "不能为空", trigger: "change" }],
        conditions: [
          {
            required: false,
            message: "不能为空",
            trigger: "blur",
            validator: this.validateParams,
          },
        ],
        // validity: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      portOptions: [],
      typeOptions: syslogType,
      levelOptions: syslogLevel,
      allLevel: false,
      allType: true,
    };
  },
  created() {
    // this.init();
  },
  methods: {
    getSyslogAlarmList(config) {
      syslogSettingService.syslogAlarmConfiglist(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },
    getTramAlarmStatusColor(status) {
      if (status) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    getLevelStatusColor(level) {
      if (level == "1") {
        return "hint";
      } else if (level == "2") {
        return "general";
      } else if (level == "3") {
        return "lurgency";
      } else if (level == "4") {
        return "senior";
      } else if (level == "5") {
        return "urgency";
      }
    },
    addTrapSetting() {
      this.$toPage({
        name: "syslogSettingAdd",
      });
    },
    editRow({ id }) {
      this.$toPage({
        name: "syslogSettingEdit",
        params: {
          id,
        },
      });
    },
    popReceiveDialog() {
      this.getSyslogSetting().then((res) => {
        this.dialogReceiveVisible = true;
      });
    },
    getSyslogSetting() {
      return syslogSettingService.syslogConfigDetail().then((res) => {
        if (res.status == 200) {
          this.form = res.data;
          if (res.data.level.length > 0) {
            this.form.level = res.data.level.split(",");
            if (this.form.level.length === this.levelOptions.length) {
              this.allLevel = true;
            }
          } else {
            this.form.level = [];
          }
          if (res.data.type.length > 0) {
            this.form.type = res.data.type.split(",");
            if (this.form.type.length === this.typeOptions.length) {
              this.allType = true;
            }
          } else {
            this.form.type = [];
          }
          this.ips = [];
          if (this.form.ip != null && this.form.ip != "") {
            this.ips = this.form.ip.split(",");
          }
          this.portOptions = [];
          if (this.form.port != null && this.form.port != "") {
            const ports = this.form.port.split(",");
            this.ports = ports;
            ports.forEach((p) => {
              this.portOptions.push({
                label: p,
                value: p,
              });
            });
          } else {
            this.ports = [];
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },
    confirmReceive() {
      const params = { ...this.form };
      params.port = this.ports?.join(",");
      params.ip = this.ips?.join(",");
      params.community = this.communitys?.join(",");
      this.$refs.form.validate((valid) => {
        if (valid) {
          if (this.form.type.length > 0) {
            params.type = this.form.type.join(",");
          } else {
            params.type = "";
          }
          if (this.form.level.length > 0) {
            params.level = this.form.level.join(",");
          } else {
            params.level = "";
          }

          syslogSettingService.syslogConfig(params).then((res) => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: "success",
              });
              // this.$toPage({name: 'reportRule'}, true)
              this.getSyslogSetting();
              this.dialogReceiveVisible = false;
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message);
            }
          });
        } else {
          return false;
        }
      });
    },
    batchDelTrapSetting() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }
      // selection = selection.filter(sel => sel.enable == false)
      // if(selection.length === 0) {
      //   this.$message({
      //     message: '没有停用规则，不能进行删除',
      //     type: 'warning'
      //   });
      //   return
      // }
      this.$confirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.multipleSelection = selection.map((item) => item.id);
          syslogSettingService
            .deleteSyslogAlarmConfig(this.multipleSelection)
            .then((res) => {
              if (res.status === 200) {
                this.$deleteInfo(res.data);
                this.$refs.table.reloadData();
              } else {
                // this.$message({
                //   message: "删除失败:" + res.message,
                //   type: "error",
                // });
                this.$errorTip("删除失败:" + res.message);
              }
            });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    enDisableReportRule(row) {
      syslogSettingService.syslogAlarmConfigEnable(row.id).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: row.enable == 1 ? "停用成功" : "启用成功",
            type: "success",
          });
          this.$refs.table.reloadData();
        } else {
          // this.$message({
          //   message:
          //     (row.enable == 1 ? "停用失败：" : "启用失败：") + res.message,
          //   type: "error",
          // });
          this.$errorTip(
            (row.enable == 1 ? "停用失败：" : "启用失败：") + res.message
          );
        }
      });
    },
    deleteRow(row) {
      this.$confirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          syslogSettingService.deleteSyslogAlarmConfig([row.id]).then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);
              this.$refs.table.reloadData();
            } else {
              // this.$message({
              //   message: "删除失败:" + res.message,
              //   type: "error",
              // });
              this.$errorTip("删除失败:" + res.message);
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },

    changePortOptions(param) {
      if (param != null && param.length > 0) {
        param.forEach((p) => {
          const index = this.portOptions.findIndex((po) => po.value == p);
          if (index < 0) {
            this.portOptions.push({
              label: p,
              value: p,
            });
          }
        });
      }
    },

    changeCondition(data) {
      this.form.conditions = data;
    },

    chooseAll(type) {
      if (type === "level") {
        if (this.allLevel) {
          this.form.level = this.levelOptions.map((item, index) =>
            index.toString()
          );
        } else {
          this.form.level = [];
        }
      }

      if (type === "type") {
        if (this.allType) {
          this.form.type = this.typeOptions.map((item, index) =>
            index.toString()
          );
        } else {
          this.form.type = [];
        }
      }
    },

    checkLevel(checked) {
      this.allLevel = checked.length === this.levelOptions.length;
    },
    checkType(checked) {
      this.allType = checked.length === this.typeOptions.length;
    },
    validateParams(rule, value, callback) {
      const { required, message } = rule;

      if (required && !value) {
        return callback(message);
      } else {
        value.forEach(item => {
          if(!item.params) {
            return callback("阈值不能为空");
          }
        })
      }
      callback();
    },
  },
};
</script>

<style lang="scss" scoped>
::v-deep {
  .radio-group-validity {
    .el-radio {
      margin-right: 24px;
    }
  }
}
</style>
<style lang="scss">
.trapSetting-container {
  .urgency {
    color: #f84040;
  }
  .senior {
    color: #ac2de9;
  }
  .lurgency {
    color: #f88240;
  }
  .general {
    color: #f2eb40;
  }
  .hint {
    color: #44b2ff;
  }
}
</style>
