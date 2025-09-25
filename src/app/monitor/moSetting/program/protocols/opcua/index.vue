<template>
  <div>
    <hite-dialog
      class="common-dialog"
      :visible.sync="config.visible"
      key="snmp-dialog"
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
          :disabled="executing"
          :rules="rules"
        >
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="12">
              <hite-form-item label="IP地址" prop="ip" key="ip">
                <ip-picker
                  v-model="config.params.ip"
                  :meta="config.props.metaClass"
                  need-fetch-credential
                  need-fetch-sampling
                  :autoFetchCredential="config.props.autoFetchCredential"
                  :defaultResourceId="config.props.defaultResourceId"
                  :protocols="['opcua']"
                  :readonlys="ipPickerDisabled"
                  @resource-change="ipPickerResourceChange"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item
                label="端口"
                prop="parameters.port"
                key="parameters.port"
              >
                <el-input-number
                  v-model="config.params.parameters.port"
                  :min="1"
                  :max="999999"
                  :controls="false"
                  placeholder="请输入"
                  style="width: 100%"
                />
              </hite-form-item>
            </hite-col>

            <hite-col :span="12">
              <hite-form-item
                label="安全策略"
                prop="parameters.securityPolicy"
                key="parameters.securityPolicy"
              >
                <hite-select
                  v-model="config.params.parameters.securityPolicy"
                  :options="opcuaSecurityPolicies"
                  @change="securityPolicyChange"
                ></hite-select>
              </hite-form-item>
            </hite-col>

            <hite-col :span="12">
              <hite-form-item
                label="消息安全模式"
                prop="parameters.messageSecurityMode"
                key="parameters.messageSecurityMode"
              >
                <hite-select
                  v-model="config.params.parameters.messageSecurityMode"
                  :options="opcuaMessageSecurityModes"
                ></hite-select>
              </hite-form-item>
            </hite-col>

            <hite-col :span="12">
              <hite-form-item
                label="认证方式"
                prop="parameters.authType"
                key="parameters.authType"
              >
                <hite-select
                  v-model="config.params.parameters.authType"
                  :options="opcuaAuthTypes"
                  @change="authTypeChange"
                ></hite-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12" v-if="config.params.parameters.authType == 2">
              <hite-form-item
                label="用户名"
                prop="parameters.username"
                key="parameters.username"
              >
                <hite-input
                  v-model="config.params.parameters.username"
                  placeholder="请输入"
                  :maxlength="50"
                ></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12" v-if="config.params.parameters.authType == 2">
              <hite-form-item
                label="密码"
                prop="parameters.password"
                key="parameters.password"
              >
                <hite-input-password
                  v-model="config.params.parameters.password"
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
              <hite-form-item label="采集器" prop="appId" key="appId">
                <sampling-select
                  v-model="config.params.appId"
                ></sampling-select>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row
            v-if="hasResult"
            :span="24"
            :gutter="20"
            style="margin-right: 25px"
          >
            <hite-col :span="24">
              <hite-form-item label="执行结果" key="result">
                <screen :messages="messages"></screen>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button key="cancel" type="default" @click="closeTool"
          >取消</hite-button
        >
        <template v-if="hasResult">
          <hite-button key="export" :disabled="executing" @click="exportResult">
            导出结果
          </hite-button>
          <hite-button key="clear" :disabled="executing" @click="clearResult">
            清除结果
          </hite-button>
        </template>
        <hite-button key="execute" :loading="executing" @click="executeTool"
          >执行</hite-button
        >
      </span>
    </hite-dialog>
  </div>
</template>

<script>
import programService from "@/api/monitor/programService";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import oidSelect from "@/app/components/oid/select/index.vue";
import ipPicker from "@/app/components/ip-picker/index.vue";
import { validateIp } from "@/components/hite/ip/rule";
import {
  protocolOptions,
  opcuaAuthTypes,
  opcuaSecurityPolicies,
  opcuaMessageSecurityModes,
} from "@/app/components/protocols/utils/constant";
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
      default: () => getDefaultConfig(),
    },
  },
  data() {
    return {
      versionOpts,
      rules: {
        ip: [
          {
            required: true,
            message: "请输入IP地址",
            trigger: "change",
            validator: validateIp,
          },
        ],
        "parameters.port": [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        "parameters.username": [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        "parameters.authType": [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        "parameters.securityPolicy": [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        "parameters.messageSecurityMode": [
          { required: true, message: "不能为空", trigger: "change" },
        ],
      },
      executing: false,
      messages: [],
      protocolOptions,
      opcuaAuthTypes,
      opcuaSecurityPolicies,
      opcuaMessageSecurityModes,
    };
  },
  computed: {
    hasResult() {
      return this.messages && this.messages.length > 0;
    },
    ipPickerDisabled() {
      return [this.executing, this.executing, this.executing, this.executing];
    },
  },
  methods: {
    authTypeChange(val) {
      if (val !== 2) {
        //不是用户密码模式，则删除用户密码
        this.config.params.parameters.username = null;
        this.config.params.parameters.password = null;
      }
    },
    securityPolicyChange(val) {
      if (val === "None") {
        this.opcuaMessageSecurityModes = [{ value: 1, label: "无" }];
        this.config.params.parameters.messageSecurityMode = 1;
      } else {
        this.opcuaMessageSecurityModes = [
          { value: 2, label: "仅签名" },
          { value: 3, label: "签名且加密" },
        ];
        this.config.params.parameters.messageSecurityMode = 3;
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
          const { ...reqData } = this.config.params;
          this.executing = true;
          this.addMessage("开始执行!");
          programService
            .testProgram(reqData)
            .then((res) => {
              const { status, data } = res;
              if (status === 200) {
                const message =
                  typeof data === "string" && data.trim().length ? data : "";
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
    async handleCredentialSelect(credential) {
      if (credential) {
        const {
          opcuaAuthType: authType,
          opcuaSecurityPolicy: securityPolicy,
          opcuaMessageSecurityMode: messageSecurityMode,
          ...restParameters
        } = credential.parameters;
        this.config.params.parameters = {
          authType,
          securityPolicy,
          messageSecurityMode,
          ...restParameters,
        };
      }
    },
    ipPickerResourceChange({ credentials, sampling }) {
      const { opcua: credential } = credentials;
      this.handleCredentialSelect(credential);

      if (sampling) {
        this.config.params.appId = sampling.appId;
      }
    },
    async exportResult() {
      const { action } = await this.$commonHiteConfirm({
        text: "确认导出执行结果吗?",
      });
      if (action === "cancel") return;

      const text = this.messages.join("\n");
      const filename = `snmp-${this.config.params.ip}-执行结果`;

      this.$downloadTXT({ filename, text });
    },
    async clearResult() {
      const { action } = await this.$commonHiteConfirm({
        text: "确认清除执行结果吗?",
      });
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
        color: #39adff;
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
