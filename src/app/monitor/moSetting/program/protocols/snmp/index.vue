<template>
  <div>
    <hite-dialog class="common-dialog" :visible.sync="config.visible" key="snmp-dialog" :title="config.tool.label" width="1000px" top="20vh" @close="closeTool">
      <div class="protocols-tools-content">
        <hite-form ref="form" :model="config.params" label-width="120px" :disabled="executing" :rules="rules">
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="12">
              <hite-form-item label="IP地址" prop="ip" key="ip">
                <ip-picker
                  v-model="config.params.ip"
                  :readonlys="ipPickerDisabled"
                  need-fetch-sampling
                  @resource-change="ipPickerResourceChange"
                  @selection-change="handleIpAddressChange"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="端口" prop="parameters.port" key="parameters.port">
                <el-input-number v-model="config.params.parameters.port" :min="1" :max="8000" :controls="false"
                  placeholder="请输入" style="width:100%;" />
              </hite-form-item>
            </hite-col>

            <hite-col :span="12">
              <hite-form-item label="协议类型" prop="parameters.snmpVersion">
                <div class="version-wrapper">
                  <hite-select v-model="config.params.parameters.snmpVersion" :options="versionOpts" />
                  <div class="visitKey-btn" @click="dialogVisitKeyVisible = true;">
                    <i class="iconfont" style="padding-left: 12px; padding-right: 12px;">&#xe693;</i>
                  </div>
                </div>
              </hite-form-item>
            </hite-col>

            <template v-if="config.params.parameters.snmpVersion === '3'">
              <hite-col :span="12">
                <hite-form-item label="用户名" prop="parameters.username" key="parameters.username">
                  <hite-input v-model="config.params.parameters.username" placeholder="请输入" :maxlength="50"></hite-input>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="安全级别" prop="parameters.security" key="parameters.security">
                  <hite-select v-model="config.params.parameters.security" :options="[{
                    label: 'authNoPriv',
                    value: 2
                  }, {
                    label: 'authPriv',
                    value: 3
                  }]"></hite-select>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="认证协议" prop="parameters.authType" key="parameters.authType">
                  <hite-select v-model="config.params.parameters.authType" :options="[{
                    label: 'SHA',
                    value: 0
                  }, {
                    label: 'MD5',
                    value: 1
                  }, {
                    label: 'SHA256',
                    value: 2
                  }]"></hite-select>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="认证密码" prop="parameters.authPass" key="parameters.authPass">
                  <hite-input-password
                    v-model="config.params.parameters.authPass"
                    placeholder="请输入"
                    :maxlength="255"
                    :always-encrypted="
                      $$hiteConfig.global.config.isHideCredPwdSwitch
                    "
                  ></hite-input-password>
                </hite-form-item>
              </hite-col>
              <template v-if="config.params.parameters.security == 3">
                <hite-col :span="12">
                  <hite-form-item label="加密协议" prop="parameters.privType" key="parameters.privType">
                    <hite-select v-model="config.params.parameters.privType" :options="[{
                      label: 'DES',
                      value: 0
                    }, {
                      label: 'DESEDE',
                      value: 1
                    }, {
                      label: 'AES128',
                      value: 2
                    }, {
                      label: 'AES192',
                      value: 3
                    }, {
                      label: 'AES256',
                      value: 4
                    }]"></hite-select>
                  </hite-form-item>
                </hite-col>

                <hite-col :span="12">
                  <hite-form-item label="加密密码" prop="parameters.privPass" key="parameters.privPass">
                    <hite-input-password
                      v-model="config.params.parameters.privPass"
                      placeholder="请输入"
                      :maxlength="255"
                      :always-encrypted="
                        $$hiteConfig.global.config.isHideCredPwdSwitch
                      "
                    ></hite-input-password>
                  </hite-form-item>
                </hite-col>
              </template>
            </template>

            <template v-if="config.params.handlerType == 4">
              <hite-col :span="12">
                <hite-form-item label="数据类型" prop="snmpSetParam.dataType" key="snmpSetParam.dataType">
                  <hite-select v-model="config.params.snmpSetParam.dataType" enum="snmp_data_type"></hite-select>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="值" prop="snmpSetParam.value" key="snmpSetParam.value">
                  <hite-input v-model="config.params.snmpSetParam.value"></hite-input>
                </hite-form-item>
              </hite-col>
            </template>

            <template v-if="config.params.parameters.snmpVersion == '1' || config.params.parameters.snmpVersion == '2c'">
              <hite-col :span="12">
                <hite-form-item label="读共同体名" prop="communityRead" key="communityRead">
                  <hite-input-password
                    v-model="config.params.parameters.communityRead"
                    placeholder="请输入"
                    :maxlength="50"
                    :always-encrypted="
                      $$hiteConfig.global.config.isHideCredPwdSwitch
                    "
                  ></hite-input-password>
                </hite-form-item>
              </hite-col>
            </template>

            <hite-col :span="12">
              <hite-form-item label="采集器" prop="appId" key="appId">
                <sampling-select v-model="config.params.appId"></sampling-select>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row v-if="hasResult" :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="24">
              <hite-form-item label="执行结果" key="result">
                <screen :messages="messages"></screen>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button key="cancel" type="default" @click="closeTool">取消</hite-button>
        <template v-if="hasResult">
          <hite-button key="export" :disabled="executing" @click="exportResult">
            导出结果
          </hite-button>
          <hite-button key="clear" :disabled="executing" @click="clearResult">
            清除结果
          </hite-button>
        </template>
        <hite-button key="execute" :loading="executing" @click="executeTool">执行</hite-button>
      </span>
    </hite-dialog>
    <hite-dialog title="访问凭据" :visible.sync="dialogVisitKeyVisible" key="visitKey-dialog" width="90%" height="80%" @close="dialogVisitKeyVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="visitKeyTable" v-model="visitKeyTableConfig" :page="visitKeyPage"
            @load="visitKeyLoadPage">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button key="cancel" type="default" @click="dialogVisitKeyVisible = false">取消</hite-button>
        <hite-button key="confirm" @click="confirmVisitKey">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import programService from "@/api/monitor/programService";
import credentialService from "@/api/monitor/credentialService";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import oidSelect from '@/app/components/oid/select/index.vue';
import ipPicker from "@/app/components/ip-picker/index.vue";
import { validateIp } from "@/components/hite/ip/rule";
import { fetchCredential } from "@/app/components/protocols/utils/requestWrapper";
import { getDefaultConfig, versionOpts } from "../utils/config";
import screen from "../screen/index.vue";

export default {
  components: {
    samplingSelect,
    oidSelect,
    screen,
    ipPicker,
  },
  props: {
    config: {
      type: Object,
      default: () => getDefaultConfig()
    },
  },
  data() {
    return {
      versionOpts,
      rules: {
        ip: [
          { required: true, message: '请输入IP地址', trigger: 'change', validator: validateIp }
        ],
        'parameters.port': [
          { required: true, message: '不能为空', trigger: ['blur', 'change'] }
        ],
        'parameters.communityRead': [
          { required: true, message: '不能为空', trigger: ['blur', 'change'] }
        ],
        'parameters.username': [
          { required: true, message: '不能为空', trigger: ['blur', 'change'] }
        ],
        'snmpSetParam.value': [
          { required: true, message: '不能为空', trigger: ['blur', 'change'] }
        ],
        'parameters.privType': [
          { required: true, message: '不能为空', trigger: ['blur', 'change'] }
        ],
        'parameters.privPass': [
          { required: true, message: '不能为空', trigger: ['blur', 'change'] }
        ],
      },
      executing: false,
      messages: [],
      dialogVisitKeyVisible: false,
      visitKeyPage: [],
      visitKeyTableConfig: {
        selectMode: "single",
        refresh: {
          topics: "monitor_credential"
        },
        columns: [
          { name: "name", label: "凭据标识", width: 100, type: "router", router: { name: "visitKeyDetail", params: "name" } },
          { name: "protocol", label: "协议类型", type: "enum", enum: "monitor_credential_protocol", width: 100, search: false },
          { name: "resourceClass", label: "资源类型", type: "meta", width: 120 },
          { name: "description", label: "描述", width: 150, sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }
        ],
        sort: { column: 'updatedTime', order: 'desc' },
      },
    }
  },
  computed: {
    hasResult() {
      return this.messages && this.messages.length > 0;
    },
    ipPickerDisabled() {
      return [this.executing, this.executing, this.executing, this.executing];
    },
  },
  watch: {
    "config.props.visitKeyItems": {
      handler(val) {
        if (val) {
          this.handleVisitKeyChange(val);
        }
      },
      immediate: true,
    }
  },
  methods: {
    validate() {
      return new Promise((resolve, reject) => {
        let v = this.$refs.form;
        if (v != null && v.validate != null) {
          v.validate((valid, info) => {
            if (valid) {
              resolve(valid);
            } else {
              reject(info);
            }
          });
        } else {
          resolve(true);
        }
      });
    },
    closeVisitKey() {
      this.config.props.visitKeyItems = null
      this.config.params.parameters.communityRead = null
      this.config.params.parameters.username = null
      this.config.params.parameters.security = null
      this.config.params.parameters.authType = null
      this.config.params.parameters.authPass = null
      this.config.params.parameters.privType = null
      this.config.params.parameters.privPass = null
    },
    confirmVisitKey() {
      const selectedVisitKey = this.$refs.visitKeyTable.getSelection()
      if (selectedVisitKey == null) {
        this.$message({
          message: '请选择访问凭据',
          type: 'warning'
        });
        return
      }

      this.config.props.visitKeyItems = selectedVisitKey;
      this.dialogVisitKeyVisible = false
    },
    handleVisitKeyChange() {
      const ifSnmp = this.config.props.visitKeyItems.protocol == "snmp";

      if (ifSnmp) {
        const ifV1 = this.config.props.visitKeyItems?.parameters?.snmpVersion === "1";
        const ifV1OrV2 = this.config.props.visitKeyItems?.parameters?.snmpVersion === "2c";
        const ifV3 = this.config.props.visitKeyItems?.parameters?.snmpVersion === "3";

        if (ifV1) {
          this.config.params.parameters.snmpVersion = "1";
          this.config.params.parameters.port = this.config.props.visitKeyItems.parameters.port;
          this.config.params.parameters.communityRead = this.config.props.visitKeyItems.parameters.communityRead;
        } else if (ifV1OrV2) {
          this.config.params.parameters.snmpVersion = "2c";
          this.config.params.parameters.port = this.config.props.visitKeyItems.parameters.port;
          this.config.params.parameters.communityRead = this.config.props.visitKeyItems.parameters.communityRead;
        } else if (ifV3) {
          this.config.params.parameters.snmpVersion = "3";
          this.config.params.parameters.port = this.config.props.visitKeyItems.parameters.port;
          this.config.params.parameters.username = this.config.props.visitKeyItems.parameters.username
          this.config.params.parameters.security = this.config.props.visitKeyItems.parameters.security
          this.config.params.parameters.authType = this.config.props.visitKeyItems.parameters.authType
          this.config.params.parameters.authPass = this.config.props.visitKeyItems.parameters.authPass
          this.config.params.parameters.privType = this.config.props.visitKeyItems.parameters.privType
          this.config.params.parameters.privPass = this.config.props.visitKeyItems.parameters.privPass
        }
      }
      console.log('this.config.props.visitKeyItems:', this.config.props.visitKeyItems);
    },
    async handleIpAddressChange(selectedItem) {
      const resourceId = selectedItem.id;
      const res = await fetchCredential({ resourceId, type: "snmp" });

      if (!res) return;

      const visitKeyItems = res.data;

      this.config.props.visitKeyItems = visitKeyItems;
    },
    visitKeyLoadPage(config) {
      if (!config) {
        config = { filters: [] }
      }
      config.filters.push({ column: 'protocol', comparison: "IN", params: ["snmp", "snmpv3"], condition: "AND" })
      credentialService.page(config).then(res => {
        if (res.status == 200) {
          this.visitKeyPage = res.data.rows;
          this.visitKeyTableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    closeTool() {
      this.config.visible = false;
      this.$nextTick(() => {
        this.config.tool = {};
        this.config.params = {};
        this.messages = [];
        this.executing = false;
        this.$emit("close");
      });
    },
    executeTool() {
      this.validate()
        .then(() => {
          const { snmpSetParam, ...reqData } = this.config.params;
          this.executing = true;
          this.addMessage("开始执行!");
          programService.testProgram(reqData)
            .then((res) => {
              const { status, data } = res;
              if (status === 200) {
                const message = typeof data === "string" && data.trim().length ? data : "";
                this.addMessage(message);
              } else {
                const msg = res.message || "失败";
                this.addMessage(msg);
                this.$errorTip(msg);
              }
            })
            .finally(() => {
              this.executing = false;
              this.addMessage("执行完成!");
            });
        })
        .catch(() => {});
    },
    ipPickerResourceChange({ sampling }) {
      if (sampling) {
        this.config.params.appId = sampling.appId;
      }
    },
    async exportResult() {
      const { action } = await this.$commonHiteConfirm({ text: "确认导出执行结果吗?" });
      if (action === "cancel") return;

      const text = this.messages.join("\n");
      const filename = `snmp-${this.config.params.ip}-执行结果`;

      this.$downloadTXT({ filename, text });
    },
    async clearResult() {
      const { action } = await this.$commonHiteConfirm({ text: "确认清除执行结果吗?" });
      if (action === "cancel") return;

      this.messages = [];
    },
    addMessage(message) {
      this.messages.push(message);
    },
  },
};
</script>

<style lang="scss" scoped>
.protocols-tools-content {
  padding: 16px 0 11px;

  .form-item-handlerType {
    .el-radio-group {
      height: 32px;
    }
  }

  .version-wrapper {
    display: flex;
    justify-content: flex-start;
    align-items: center;

    .visitKey-btn {
      // width: 32px;
      // height: 32px;
      border: 1px solid var(--basic-border-color);
      text-align: center;
      margin-left: 2px;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      user-select: none;
      cursor: pointer;

      .iconfont {
        font-size: 16px;
        color: #39ADFF;
      }
    }
  }
}

::v-deep {
  .el-input-number .el-input__inner {
    text-align: left;
  }
}
</style>
