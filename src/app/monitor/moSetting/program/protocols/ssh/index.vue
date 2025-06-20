<template>
  <div>
    <hite-dialog class="common-dialog" :visible.sync="config.visible" :title="config.tool.label" width="1000px" top="20vh" @close="closeTool">
      <div class="protocols-tools-content">
        <hite-form ref="form" :model="config.params" label-width="120px" :disabled="executing" :rules="rules">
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
                  :readonlys="ipPickerDisabled"
                  :protocols="['ssh']"
                  @resource-change="ipPickerResourceChange"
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
              <hite-form-item label="用户名" prop="parameters.username" key="parameters.username">
                <div class="credential-container">
                  <hite-input v-model="config.params.parameters.username" placeholder="请输入" :maxlength="50"></hite-input>
                  <div class="append">
                    <div class="append-icon">
                      <i class="iconfont" @click="openCredencial">&#xe693;</i>
                    </div>
                  </div>
                </div>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="密码" prop="parameters.password" key="parameters.password">
                <hite-input-password
                  v-model="config.params.parameters.password"
                  type="parameters.password"
                  placeholder="请输入"
                  :maxlength="255"
                  :always-encrypted="
                    $$hiteConfig.global.config.isHideCredPwdSwitch
                  "
                ></hite-input-password>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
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
import credentialSelect from "@/app/components/credential/select/index.vue";
import programService from "@/api/monitor/programService";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import ipPicker from "@/app/components/ip-picker/index.vue";
import { validateIp } from "@/components/hite/ip/rule";
import { getObject } from "@/utils/index";
import { getDefaultConfig } from "../utils/config";
import screen from "../screen/index.vue";

export default {
  components: {
    credentialSelect,
    samplingSelect,
    ipPicker,
    screen,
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
        ip: [
          { required: true, message: '请输入IP地址', trigger: 'change', validator: validateIp }
        ],
        "parameters.port": [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        "parameters.username": [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        "parameters.password": [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      executing: false,
      messages: [],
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
          const reqData = this.config.params;
          this.executing = true;
          programService.testProgram(reqData)
            .then((res) => {
              const { status, data } = res;
              if (status === 200) {
                const message = typeof data === "string" && data.trim().length ? data : "";
                this.addMessage(message);
              } else {
                const msg = res.message || "失败";
                // this.$message.error(msg);
                this.$errorTip(msg);
              }
            })
            .finally(() => {
              this.executing = false;
            });
        })
        .catch(() => {});
    },
    async exportResult() {
      const { action } = await this.$commonHiteConfirm({ text: "确认导出执行结果吗?" });
      if (action === "cancel") return;

      const text = this.messages.join("\n");
      const filename = `ssh-${this.config.params.ip}-执行结果`;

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
    openCredencial() {
      this.$refs.credentialSelect.openSelect();
    },
    handleCredentialSelect(credential) {
      if (credential) {
        const parameters = getObject(credential.parameters);
        this.config.params.parameters.username = parameters.username;
        this.config.params.parameters.password = parameters.password;
        this.config.params.parameters.port = parameters.port;
      } else {
        this.config.params.parameters.username = "";
        this.config.params.parameters.password = "";
        this.config.params.parameters.port = 22;
        this.$nextTick(() => {
          this.$refs.form.clearValidate();
        });
      }
    },
    ipPickerResourceChange({ credentials, sampling }) {
      const { ssh: credential } = credentials;
      this.handleCredentialSelect(credential);

      if (sampling) {
        this.config.params.appId = sampling.appId;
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

.dialog-wrapper {
  padding: 15px;
}

.credential-container {
  display: flex;
  .username-ipt {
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
    padding: 0 20px 0 20px;
    white-space: nowrap;
    .append-icon {
      margin-left: -20px;
      margin-right: -20px;
      padding-left: 12px;
      padding-right: 12px;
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
