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
                  :protocols="['ssh']"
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
              <hite-form-item label="用户名" prop="userName" key="userName">
                <div class="un-ipt-container">
                  <hite-input
                    class="un-ipt"
                    v-model="config.params.userName"
                    placeholder="请输入"
                    :maxlength="50"
                  ></hite-input>
                  <div class="append" title="选择用户名">
                    <div class="append-icon">
                      <i class="iconfont" @click="openCredencial">&#xe693;</i>
                    </div>
                  </div>
                </div>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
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
              <hite-form-item label="版本" prop="protocol" key="protocol">
                <hite-select
                  v-model="config.params.protocol"
                  :options="protocolOptions"
                ></hite-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="特权模式密码" prop="enablePassword" key="enablePassword">
                <hite-input-password
                  v-model="config.params.enablePassword"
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
      width="1200px"
      :showClose="true"
      @close="handleVxtermClose"
    >
      <div class="dialog-wrapper">
        <v-xterm ref="vxterm" v-if="xtermVisiable" :config="config"></v-xterm>
      </div>
    </hite-dialog>

    <credential-select
      hidden
      ref="credentialSelect"
      protocol="ssh"
      style="height: 25px; margin-top: -8px"
      @select="handleCredentialSelect"
    ></credential-select>
  </div>
</template>

<script>
import { cloneDeep } from "lodash";
import credentialSelect from "@/app/components/credential/select/index.vue";
import toolService from "@/api/operation/toolService.js";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import ipPicker from "@/app/components/ip-picker/index.vue";
import { validateIp } from "@/components/hite/ip/rule";
import { getObject } from "@/utils/index";
import { getDefaultConfig } from "../utils/config";
import { protocolOptions } from "../utils/constant";
import vXterm from "../xterm/index.vue";

export default {
  components: {
    credentialSelect,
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
        userName: [{ required: true, message: "不能为空", trigger: "change" }],
        password: [{ required: true, message: "不能为空", trigger: "change" }],
      },
      result: false,
      started: false,
      messages: [],
      xtermVisiable: false,
      protocolOptions,
    };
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
    openCredencial() {
      this.$refs.credentialSelect.openSelect();
    },
    handleCredentialSelect(credential) {
      if (credential) {
        const parameters = getObject(credential.parameters);
        this.config.params.userName = parameters.username;
        this.config.params.password = parameters.password;
        this.config.params.enablePassword = parameters.enablePassword;
        this.config.params.port = parameters.port;
      } else {
        this.config.params.userName = "";
        this.config.params.password = "";
        this.config.params.enablePassword = "";
        this.config.params.port = 22;
        this.$nextTick(() => {
          this.$refs.form.clearValidate();
        });
      }
    },
    ipPickerResourceChange({ credentials, sampling }) {
      const { ssh: credential } = credentials;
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

.un-ipt-container {
  display: flex;
  .un-ipt {
    flex: 1;
    ::v-deep {
      .el-input__inner {
        border-top-right-radius: 0;
        border-bottom-right-radius: 0;
      }
    }
  }

  .append {
    background: transparent;
    border: 1px solid var(--basic-border-color);
    border-left: none;
    color: #909399;
    vertical-align: middle;
    display: table-cell;
    position: relative;
    border-radius: 0 4px 4px 0;
    width: 32px;
    white-space: nowrap;
    .append-icon {
      height: 30px;
      display: -webkit-box;
      display: -ms-flexbox;
      display: flex;
      -webkit-box-align: center;
      -ms-flex-align: center;
      align-items: center;
      -webkit-box-pack: center;
      -ms-flex-pack: center;
      justify-content: center;
      cursor: pointer;
      color: #39adff;
      .iconfont {
        font-size: 16px;
        color: #39adff;
      }
    }
  }
}
</style>

<style lang="scss">
.xterm-dialog {
  .el-dialog__body {
    border-radius: 0 0 8px 8px;
  }
}
</style>
