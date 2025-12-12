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
                  :protocols="['jdbc']"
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
              <hite-form-item label="用户名" prop="username" key="username">
                <hite-input
                  v-model="config.params.username"
                  placeholder="请输入"
                  :maxlength="50"
                ></hite-input>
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
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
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
              <hite-form-item label="数据库" prop="database" key="database">
                <hite-input
                  v-model="config.params.database"
                  placeholder="请输入"
                  maxlength="50"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="数据库类型" prop="resource" key="resource">
                <hite-select
                  v-model="config.params.resource"
                  enum="credential_jdbc_type"
                ></hite-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="24">
              <hite-form-item label="sql" prop="sql" key="sql">
                <hite-input
                  type="textarea"
                  v-model="config.params.sql"
                ></hite-input>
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
          <hite-row
            v-if="hasResult"
            :span="24"
            :gutter="20"
            style="margin-right: 25px"
          >
            <hite-col :span="24">
              <hite-form-item label="执行结果" key="result">
                <screen :messages="messages" :showTable="showTable"></screen>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeTool">取消</hite-button>
        <template v-if="hasResult">
          <hite-button key="clear" :disabled="executing" @click="clearResult">
            清除结果
          </hite-button>
        </template>
        <hite-button type="primary" :loading="executing" @click="executeJDBC"
          >执行</hite-button
        >
        <!-- <hite-button type="primary" :loading="started" @click="executeTool"
          >执行</hite-button
        > -->
      </span>
    </hite-dialog>
  </div>
</template>

<script>
import ToolExecutor from "@/api/operation/toolExecutor.js";
import toolService from "@/api/operation/toolService.js";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import ipPicker from "@/app/components/ip-picker/index.vue";
import { validateIp } from "@/components/hite/ip/rule";
import { getObject } from "@/utils/index";
import { getDefaultConfig } from "../utils/config";
import screen from "../screen/index.vue";

export default {
  components: {
    samplingSelect,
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
      rules: {
        ipAddress: [
          {
            required: true,
            message: "请输入IP地址",
            trigger: "change",
            validator: validateIp,
          },
        ],
        username: [
          {
            required: true,
            message: "不能为空",
            trigger: "change",
          },
        ],
        resource: [
          {
            required: true,
            message: "不能为空",
            trigger: "change",
          },
        ],
        password: [
          {
            required: true,
            message: "不能为空",
            trigger: "change",
          },
        ],
        database: [
          {
            required: true,
            message: "不能为空",
            trigger: "change",
          },
        ],
      },
      executing: false,
      result: false,
      started: false,
      messages: [],
      showTable: false,
    };
  },
  computed: {
    hasResult() {
      return this.messages && this.messages.length > 0;
    },
  },
  created() {
    this.toolExecutor = new ToolExecutor();
  },
  beforeDestroy() {
    try {
      this.toolExecutor.disconnect();
      this.toolExecutor = null;
    } catch (err) {
      console.log(err);
    }
  },
  methods: {
    async clearResult() {
      const { action } = await this.$commonHiteConfirm({
        text: "确认清除执行结果吗?",
      });
      if (action === "cancel") return;

      this.messages = [];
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
        this.started = false;

        this.$emit("close");
      });
    },
    // executeTool() {
    //   this.clearResult();

    //   this.validate()
    //     .then(() => {
    //       const { samplingId: appId } = this.config.params;
    //       const { type } = this.config.tool;
    //       const params = { appId, type };
    //       const data = this.config.params;
    //       this.started = true;

    //       toolService
    //         .checkConnection({ params, data })
    //         .then((res) => {
    //           if (res.status === 200) {
    //             this.result = true;
    //           } else {
    //             const msg = res.message || "失败";
    //             // this.$message.error(msg);
    //             this.$errorTip(msg);
    //           }
    //         })
    //         .finally(() => {
    //           this.started = false;
    //         });
    //     })
    //     .catch(() => {});
    // },
    handleCredentialSelect(credential) {
      if (credential) {
        const parameters = getObject(credential.parameters);
        this.config.params.username = parameters.username;
        this.config.params.password = parameters.password;
        this.config.params.port = parameters.port;
        this.config.params.database = parameters.database;
        this.config.params.resource = parameters.resource;
      } else {
        this.config.params.username = "";
        this.config.params.password = "";
        this.config.params.port = void 0;
        this.config.params.database = "";
        this.config.params.resource = "";
        this.$nextTick(() => {
          this.$refs.form.clearValidate();
        });
      }
    },
    ipPickerResourceChange({ credentials, sampling }) {
      const { jdbc: credential } = credentials;
      this.handleCredentialSelect(credential);

      if (sampling) {
        this.config.params.samplingId = sampling.appId;
      }
    },
    executeJDBC() {
      this.showTable = false;
      this.validate()
        .then(() => {
          const { samplingId } = this.config.params;
          const { type } = this.config.tool;
          this.toolExecutor.connect({
            samplingId,
            type,
            onOpen: this.connected,
            onClose: this.disconnected,
            onMessage: this.onMsg,
            onError: this.onError,
          });
          this.executing = true;
        })
        .catch(() => {});
    },

    connected() {
      this.addMessage("开始执行!");
      this.toolExecutor.send(this.config.params);
    },
    onMsg(msg) {
      if (msg.includes("columnList") && msg.includes("dataList")) {
        this.showTable = true;
        msg = JSON.parse(msg);
      }
      this.addMessage(msg);
    },
    onError(msg) {
      this.addMessage(msg.content);
    },
    disconnected(e) {
      this.executing = false;
    },
    addMessage(message) {
      this.executing && this.messages.push(message);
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
