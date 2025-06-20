<template>
  <div>
    <hite-dialog
      class="common-dialog"
      :visible.sync="config.visible"
      :title="config.tool.label"
      width="1000px"
      top="20vh"
      @close="closeTool"
    >
      <div class="protocols-tools-content">
        <hite-form
          ref="form"
          :model="config.params"
          label-width="120px"
          :disabled="started"
          :rules="rules"
        >
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="12">
              <hite-form-item label="IP地址" prop="ipAddress" key="ipAddress">
                <ip-picker
                  v-model="config.params.ipAddress"
                  :meta="config.props.metaClass"
                  need-fetch-credential
                  need-fetch-sampling
                  :autoFetchCredential="config.props.autoFetchCredential"
                  :defaultResourceId="config.props.defaultResourceId"
                  :protocols="['opcua']"
                  :readonlys="[started, started, started, started]"
                  @resource-change="ipPickerResourceChange"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="端口" prop="port" key="port">
                <el-input-number
                  v-model="config.params.port"
                  :min="1"
                  :max="999999"
                  :controls="false"
                  placeholder="请输入"
                  style="width: 100%"
                />
              </hite-form-item>
            </hite-col>

            <hite-col :span="12">
              <hite-form-item label="安全策略" prop="opcuaSecurityPolicy" key="opcuaSecurityPolicy">
                <hite-select v-model="config.params.opcuaSecurityPolicy" :options="opcuaSecurityPolicies" @change="opcuaSecurityPolicyChange"></hite-select>
              </hite-form-item>
            </hite-col>

            <hite-col :span="12">
              <hite-form-item label="消息安全模式" prop="opcuaMessageSecurityMode" key="opcuaMessageSecurityMode">
                <hite-select v-model="config.params.opcuaMessageSecurityMode" :options="opcuaMessageSecurityModes"></hite-select>
              </hite-form-item>
            </hite-col>

            <hite-col :span="12">
              <hite-form-item label="认证方式" prop="opcuaAuthType" key="opcuaAuthType">
                <hite-select v-model="config.params.opcuaAuthType" :options="opcuaAuthTypes" @change="opcuaAuthTypeChange"></hite-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12" v-if="config.params.opcuaAuthType==2">
              <hite-form-item label="用户名" prop="username" key="username">
                <hite-input
                  v-model="config.params.username"
                  placeholder="请输入"
                  :maxlength="50"
                ></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12" v-if="config.params.opcuaAuthType==2">
              <hite-form-item label="密码" prop="password" key="password">
                <hite-input-password
                  v-model="config.params.password"
                  type="password"
                  placeholder="请输入"
                  :maxlength="255"
                  :always-encrypted="
                    $$hiteConfig.global.config.isHideCredPwdSwitch
                  "
                ></hite-input-password>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="采集器" prop="samplingId" key="samplingId">
                <sampling-select
                  v-model="config.params.samplingId"
                ></sampling-select>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row
            v-if="result"
            :span="24"
            :gutter="20"
            style="margin-right: 25px"
          >
            <hite-col :span="24">
              <hite-form-item label="执行结果" key="result">
                <div class="excute-result">
                  <i class="el-icon-success"></i>访问正常
                </div>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeTool">取消</hite-button>
        <hite-button type="primary" :loading="started" @click="executeTool"
          >执行</hite-button
        >
      </span>
    </hite-dialog>
    <hite-dialog
      class="xterm-dialog"
      :title="`${config.params.ipAddress} SSH命令下发`"
      :visible.sync="xtermVisiable"
      key="visitKey-dialog"
      width="800px"
      :showClose="true"
      @close="handleVxtermClose"
    >
      <div class="dialog-wrapper">
        <v-xterm ref="vxterm" v-if="xtermVisiable" :config="config"></v-xterm>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import { cloneDeep } from "lodash";
import toolService from "@/api/operation/toolService.js";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import ipPicker from "@/app/components/ip-picker/index.vue";
import { validateIp } from "@/components/hite/ip/rule";
import { getObject } from "@/utils/index";
import { getDefaultConfig } from "../utils/config";
import { protocolOptions,opcuaAuthTypes,opcuaSecurityPolicies,opcuaMessageSecurityModes } from "../utils/constant";
import vXterm from "../xterm/index.vue";

export default {
  components: {
    samplingSelect,
    vXterm,
    ipPicker,
  },
  props: {
    config: {
      type: Object,
      default: () => getDefaultConfig(),
    },
  },
  data() {
    return {
      rules: {
        ipAddress: [
          {
            required: true,
            message: "不能为空",
            trigger: "change",
            validator: validateIp,
          },
        ],
        port: [{ required: true, message: "不能为空", trigger: "change" }],
        username: [{ required: true, message: "不能为空", trigger: "change" }],
        opcuaAuthType: [{required: true, message: '不能为空', trigger: 'change'}],
        opcuaSecurityPolicy: [{required: true, message: '不能为空', trigger: 'change'}],
        opcuaMessageSecurityMode: [{required: true, message: '不能为空', trigger: 'change'}],
      },
      result: false,
      started: false,
      messages: [],
      xtermVisiable: false,
      protocolOptions,
      opcuaAuthTypes,
      opcuaSecurityPolicies,
      opcuaMessageSecurityModes
    };
  },
  methods: {
    opcuaAuthTypeChange(val) {
      if (val !== 2) { //不是用户密码模式，则删除用户密码
        this.config.params.username = null;
        this.config.params.password = null;
      }
    },
    opcuaSecurityPolicyChange(val) {
      if (val === 'None') {
        this.opcuaMessageSecurityModes = [
          {value: 1, label: "无"}
        ];
        this.config.params.opcuaMessageSecurityMode = 1;
      } else {
        this.opcuaMessageSecurityModes = [
          {value: 2, label: "仅签名"},
          {value: 3, label: "签名且加密"},
        ];
        this.config.params.opcuaMessageSecurityMode = 3;
      }
    },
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
    closeTool() {
      this.config.visible = false;

      // xterm显示的时候不要重置config
      if (this.xtermVisiable) return;

      this.$nextTick(() => {
        this.config.tool = {};
        this.config.params = {};
        this.messages = [];
        this.started = false;

        this.$emit("close");
      });
    },
    clearResult() {
      this.result = false;
    },
    executeTool() {
      this.clearResult();

      this.validate().then(() => {
        const { samplingId: appId } = this.config.params;
        const { type } = this.config.tool;
        const params = { appId, type };
        const data = cloneDeep(this.config.params);

        if (data.protocol === "-1") {
          delete data.protocol;
        }

        this.started = true;

        toolService
          .checkConnection({ params, data })
          .then((res) => {
            if (res.status === 200) {
              this.result = true;
              setTimeout(() => {
                this.xtermVisiable = true;
                this.config.visible = false;
              }, 600);
            } else {
              const msg = res.message || "失败";
              // this.$message.error(msg);
              this.$errorTip(res.message);
            }
          })
          .finally(() => {
            this.started = false;
          });
      })
      .catch(() => {});
    },
    handleVxtermClose() {
      this.xtermVisiable = false;
      this.result = false;
      this.closeTool();
    },
    handleCredentialSelect(credential) {
      if (credential) {
        const parameters = getObject(credential.parameters);
        this.config.params.username = parameters.username;
        this.config.params.password = parameters.password;
        this.config.params.port = parameters.port;
      } else {
        this.config.params.username = "";
        this.config.params.password = "";
        this.config.params.port = void 0;
        this.$nextTick(() => {
          this.$refs.form.clearValidate();
        });
      }
    },
    ipPickerResourceChange({ credentials, sampling }) {
      const { opcua: credential } = credentials;
      this.handleCredentialSelect(credential);

      if (sampling) {
        this.config.params.samplingId = sampling.appId;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.protocols-tools-content {
  padding: 16px 0 11px;
}

::v-deep {
  .el-input-number .el-input__inner {
    text-align: left;
  }
}

.excute-result {
  color: #52bc47;
  line-height: 32px;

  .el-icon-success {
    margin-right: 3px;
  }
}

.dialog-wrapper {
  padding: 15px;
}
</style>

<style lang="scss">
.xterm-dialog {
  .el-dialog__body {
    border-radius: 0 0 8px 8px;
  }
}
</style>
