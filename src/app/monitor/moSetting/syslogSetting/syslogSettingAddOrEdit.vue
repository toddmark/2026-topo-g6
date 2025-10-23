<template>
  <div class="container syslog-setting-container">
    <section class="main-collapse-wrapper">
      <div v-if="isPage" class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button
          v-if="ifShowEditBtn && !form.enable"
          key="edit"
          permission="monitor:logRule:edit"
          @click="goEdit"
          >编辑</hite-button
        >
        <hite-button
          v-if="ifAddMode || ifEditMode"
          key="save"
          @click="save"
          :disabled="!unsave && ifEditMode"
          >保存</hite-button
        >
        <hite-button
          v-if="ifDetailMode || ifEditMode"
          key="add"
          permission="monitor:logRule:add"
          @click="goAdd"
          >新增</hite-button
        >
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="120px"
          ref="form"
          :disabled="computedDisabled"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警规则" prop="label">
                      <hite-input
                        v-model="form.label"
                        placeholder="请输入"
                        :readonly="ifDetailMode"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <el-row>
                      <hite-form-item label="标记" prop="flag">
                        <hite-select
                          v-model="form.flag"
                          enum="system_flag"
                          disabled
                        ></hite-select>
                      </hite-form-item>
                    </el-row>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警等级">
                      <alarm-input  v-model="form.alarmLevel" :disabled="computedDisabled"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="告警类型" prop="alarmType">
                      <hite-input value="Syslog告警" disabled />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="等级" prop="protocol">
                      <hite-select
                        v-model="form.level"
                        first
                        :disabled="computedDisabled"
                      >
                        <el-option
                          v-for="(item, index) in syslogLevel"
                          :label="item"
                          :key="index"
                          :value="index"
                        />
                      </hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="规则状态">
                      <hite-switch v-model="form.enable"
                        active-text="启用"
                        inactive-text="停用"
                        :disabled="true"
                      >
                      </hite-switch>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="类型" prop="type">
                      <hite-select
                        placeholder="请选择"
                        v-model="form.type"
                        first
                        :disabled="computedDisabled"
                      >
                        <el-option
                          v-for="(item, index) in syslogType"
                          :label="item"
                          :key="index"
                          :value="index"
                        />
                      </hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="管理IP" prop="ip">
                      <hite-ip-range
                        v-model="ips"
                        :multiple="true"
                        :disabled="computedDisabled"
                      ></hite-ip-range>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警名称">
                      <hite-input v-model="form.messageFormat" :readonly="computedDisabled" />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="ifAddMode || ifEditMode">
                  <hite-col :span="24">
                    <hite-form-item label="">
                      <hite-tip>通配符：${告警规则}、${告警等级}、${告警类型}、${当前值}、${告警时间}、${IP}、${资源名称}</hite-tip>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="告警信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-form-item label="参数设置" prop="alarmCondition">
                    <conditionTableVue
                      :data="form.alarmCondition"
                      :readonly="computedDisabled"
                      @change="
                        (data) => changeCondition('alarmCondition', data)
                      "
                    />
                  </hite-form-item>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item
              title="恢复信息"
              name="3"
              v-if="form.alarmCondition.length > 0"
            >
              <main class="content">
                <hite-form-item class="restore-custom-form-item" label="恢复方式" prop="restoreCustom">
                  <hite-checkbox :value="true" disabled>人工恢复</hite-checkbox>
                  <hite-checkbox
                    class="custom-checkbox"
                    v-model="form.restoreCustom"
                    :disabled="computedDisabled"
                    >自定义</hite-checkbox
                  >
                  <div class="timing-container">
                    <hite-checkbox
                      v-model="form.timing"
                      :disabled="computedDisabled"
                      >定时恢复</hite-checkbox
                    >
                    <hite-tip v-if="form.timing">
                      注意：开启告警定时恢复后仅会对所选的告警规则生效
                    </hite-tip>
                  </div>
                </hite-form-item>
                <hite-form-item
                  label="参数设置"
                  prop="restoreCondition"
                  v-if="form.restoreCustom"
                >
                  <conditionTableVue
                    :data="form.restoreCondition"
                    :readonly="ifDetailMode"
                    @change="
                      (data) => changeCondition('restoreCondition', data)
                    "
                  />
                </hite-form-item>
                <hite-row v-if="form.timing">
                  <hite-col :span="12">
                    <hite-form-item label="时间(小时)" prop="timeout">
                      <hite-input-number
                        v-model="form.timeout"
                        :max="168"
                        :min="1"
                        :controls="false"
                        placeholder="请输入"
                        style="width: 100%"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="通知方式" name="4">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="通知方式名称" prop="noticeMethodId" key="noticeMethodId">
                      <hite-select
                        v-model="form.noticeMethodId"
                        :options="noticeMethodOptions"
                        placeholder="请选择"
                        :disabled="computedDisabled"
                        clearable
                        filterable
                        default-first-option
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script>
import { syslogLevel, syslogType } from "../sampling/constant";
import conditionTableVue from "./conditionTable.vue";
import syslogSettingService from "@/api/monitor/syslogSettingService.js";
import noticeMethodService from "@/api/monitor/noticeMethodService";
import AlarmInput from '@/app/components/alarm/input';
import { debounce } from "lodash";

export default {
  name: "syslogSettingAddOrEdit",
  components: {
    conditionTableVue,
    AlarmInput
  },

  props: {
    // 是否作为组件使用，page: 页面，component: 组件
    mode: {
      type: String,
      default: 'page',
    },
    ruleId: {
      type: [String, Number],
      default: "",
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },

  data() {
    return {
      form: {
        alarmCondition: [],
        enable: true,
        ip: "",
        flag: "1",
        restoreCustom: "",
        timing: false,
        label: "",
        level: 0,
        type: 0,
        oid: "",
        restoreCondition: [],
        alarmLevel: 3,
        messageFormat: "",
        noticeMethodId: null,
      },
      ips: [],
      rules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        alarmCondition: [
          {
            required: true,
            trigger: "change",
            validator: this.checkCondition,
          },
        ],
        restoreCondition: [
          {
            required: true,
            trigger: "change",
            validator: this.checkCondition,
          },
        ],
        timeout: [
          {
            required: true,
            type: "number",
            message: "不能为空",
            trigger: "change",
          },
        ],
      },
      snmpOptions: [
        {
          label: "V1",
          value: "V1",
        },
        {
          label: "V2C",
          value: "V2C",
        },
      ],
      syslogLevel,
      syslogType,
      // 当前路由名称
      routeName: "",
      noticeMethodOptions: [],
    };
  },

  watch: {
    "form.label": {
      handler: debounce(function (val) {
        if (!this.form.id) {
          return;
        }
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },

  computed: {
    // 是否是新增模式
    ifAddMode() {
      return this.routeName.includes("Add");
    },
    // 是否是编辑模式
    ifEditMode() {
      return this.routeName.includes("Edit");
    },
    // 是否是详情只读模式
    ifDetailMode() {
      return this.routeName.includes("Detail");
    },
    // 是否展示编辑按钮
    ifShowEditBtn() {
      return this.ifDetailMode && !this.form.enable;
    },
    isPage() {
      return this.mode === "page";
    },
    id() {
      return this.isPage ? this.$route.params.id : this.ruleId;
    },
    computedDisabled() {
      let disabled = false;

      if (this.mode === "page") {
        disabled = this.ifDetailMode;
      } else {
        disabled = this.disabled;
      }

      return disabled;
    },
  },

  mounted() {
    this.routeName = this.$route.name;
    const id = this.id;

    let noticeOptionsPromise = this.queryNoticeMethodOptions();

    if (id) {
      this.getDetail(id).then(() => {
        this.$nextTick(() => {
          this.ifEditMode && this.$watchPropsChange(['form', 'ips'] )
        })
      })
    } else {
      // 新增时
      this.form.messageFormat = "${资源名称} ${IP} ${告警规则}，当前值：${当前值}";

      noticeOptionsPromise.finally(() => {
        this.$nextTick(() => {
          // watch props change after response of request
          this.$watchPropsChange([
            "form",
            "ips",
          ]);
        });
      });
    }
  },

  methods: {
    getDetail(id) {
      return syslogSettingService.syslogAlarmConfigId(id).then((res) => {
        if (res.data) {
          const { ip } = res.data;
          this.form = res.data;
          if (ip.length > 0) {
            this.ips = res.data.ip.split(",");
          }
        }
      })
    },
    queryNoticeMethodOptions() {
      const config = {
        pageNum: 1,
        pageSize: 10000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
        noticeType: "alarm",
      };

      return noticeMethodService.queryConfigList(config).then((res) => {
        if (res.status == 200) {
          let systemNoticeMethod = null;

          this.noticeMethodOptions = res.data.rows.map(
            (item) => {
              if (item.flag === "0") {
                systemNoticeMethod = item;
              }

              return {
                label: item.label,
                value: item.id,
              };
            }
          );

          if (this.ifAddMode && systemNoticeMethod) {
            this.form.noticeMethodId = systemNoticeMethod.id;
          }
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    goback() {
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'logRule'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'logRule'
        }, true)
      }
    },

    // 跳转到编辑页
    goEdit() {
      this.$toPage(
        {
          name: "syslogSettingEdit",
          params: {
            id: this.form.id,
          },
        },
        true
      );
    },

    // 跳转到添加页
    goAdd() {
      this.$toPage({
        name: "syslogSettingAdd",
      });
    },

    save() {
      this.form.oid = this.oids?.join(",");
      this.form.ip = this.ips?.join(",");
      this.$refs.form.validate((valid) => {
        if (valid) {
          if (!this.form.restoreCustom && this.form.restoreCondition) {
            this.form.restoreCondition = [];
          }

          if (this.form.noticeMethodId === "") {
            this.form.noticeMethodId = null;
          }

          if (this.form.id) {
            syslogSettingService
              .editSyslogAlarmConfig(this.form, this.form.id)
              .then((res) => {
                if (res.status === 200) {
                  this.$message({
                    message: "保存成功",
                    type: "success",
                  });
                  this.getDetail(this.form.id).then(() => {
                    this.$nextTick(() => {
                      this.unsave = false
                    })
                  })
                } else {
                  // this.$message.error(res.message);
                  this.$errorTip(res.message);
                }
              });
          } else {
            syslogSettingService.syslogAlarmConfig(this.form).then((res) => {
              if (res.status === 200) {
                this.$message({
                  message: "保存成功",
                  type: "success",
                });
                if (res.data) {
                  this.$toPage(
                    {
                      name: "syslogSettingEdit",
                      params: {
                        id: res.data,
                      },
                    },
                    true
                  );
                }
              } else {
                // this.$message.error(res.message);
                this.$errorTip(res.message);
              }
            });
          }
        } else {
          return false;
        }
      });
    },

    changeCondition(type, data) {
      this.form[type] = data;
    },

    checkCondition(rule, value, callback) {
      const { required, message } = rule;
      if (required && !value) {
        return callback(message);
      } else {
        for (let item of value) {
          if (!item.params) {
            return callback("请输入条件");
          }
        }

        if (value.length === 0) {
          return callback("请输入条件");
        }
      }

      callback();
    },
  },
};
</script>

<style lang="scss" scoped>
.syslog-setting-container {
  .level-radios {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    ::v-deep {
      .el-radio {
        margin-right: 0;
      }
    }
  }

  .urgency,
  .senior,
  .lurgency,
  .general,
  .hint {
    display: inline-block;
    padding: 0 16px;
    height: 24px;
    line-height: 24px;
    border-radius: 4px 4px 4px 4px;
    font-size: 14px;
    font-weight: 400;
  }
  .urgency {
    background: #f84040;
    color: #ffffff;
  }
  .senior {
    background: #ac2de9;
    color: #ffffff;
  }
  .lurgency {
    background: #f88240;
    color: #ffffff;
  }
  .general {
    background: #f2eb40;
    color: #90793d;
  }
  .hint {
    background: #44b2ff;
    color: #ffffff;
  }

  .restore-custom-form-item {
    ::v-deep {
      .el-form-item__content {
        display: flex;
        align-items: center;
        height: 32px;
      }
    }
  }

  .custom-checkbox {
    margin-right: 30px;
  }

  .timing-container {
    display: inline-flex;
    align-items: center;
    .alert-display {
      white-space: nowrap;
      flex: 1;
      margin-left: 8px;
      padding: 5px 8px;
    }
  }
}
</style>
