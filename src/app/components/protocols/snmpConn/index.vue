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
              <hite-form-item label="IP地址" prop="ipAddress" key="ipAddress">
                <ip-picker
                  v-model="config.params.ipAddress"
                  need-fetch-credential
                  need-fetch-sampling
                  :autoFetchCredential="config.props.autoFetchCredential"
                  :defaultResourceId="config.props.defaultResourceId"
                  :readonlys="ipPickerDisabled"
                  :meta="config.props.metaClass"
                  :protocols="['snmp']"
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

            <hite-col :span="12" v-if="[1, 2].some(val => config.params.version == val)">
              <hite-form-item
                label="读共同体名"
                prop="readCommunity"
                key="readCommunity"
              >
                <hite-input-password
                  v-model="config.params.readCommunity"
                  placeholder="请输入"
                  :maxlength="50"
                  :always-encrypted="
                    $$hiteConfig.global.config.isHideCredPwdSwitch
                  "
                ></hite-input-password>
              </hite-form-item>
            </hite-col>

            <template v-if="config.params.version == 3">
              <hite-col :span="12">
                <hite-form-item
                  label="用户名"
                  prop="snmpV3Param.userName"
                  key="snmpV3Param.userName"
                >
                  <hite-input
                    v-model="config.params.snmpV3Param.userName"
                    placeholder="请输入"
                    :maxlength="50"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
            </template>

            <hite-col :span="12">
              <hite-form-item label="协议类型" prop="version">
                <div class="version-wrapper">
                  <hite-select
                    v-model="config.params.version"
                    :options="versionOpts"
                  />
                  <div
                    class="visitKey-btn"
                    title="选择协议类型"
                    @click="dialogVisitKeyVisible = true"
                  >
                    <i class="iconfont">&#xe693;</i>
                  </div>
                </div>
              </hite-form-item>
            </hite-col>

            <hite-col :span="12" v-if="[1, 2].some(val => config.params.version == val)">
              <hite-form-item
                label="写共同体名"
                prop="writeCommunity"
                key="writeCommunity"
              >
                <hite-input-password
                  v-model="config.params.writeCommunity"
                  placeholder="请输入"
                  :maxlength="50"
                  :always-encrypted="
                    $$hiteConfig.global.config.isHideCredPwdSwitch
                  "
                ></hite-input-password>
              </hite-form-item>
            </hite-col>

            <template v-if="config.params.version == 3">
              <hite-col :span="12">
                <hite-form-item
                  label="安全级别"
                  prop="snmpV3Param.security"
                  key="snmpV3Param.security"
                >
                  <hite-select
                    v-model="config.params.snmpV3Param.security"
                    :options="[
                      {
                        label: 'authNoPriv',
                        value: 2,
                      },
                      {
                        label: 'authPriv',
                        value: 3,
                      },
                    ]"
                  ></hite-select>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item
                  label="认证协议"
                  prop="snmpV3Param.authType"
                  key="snmpV3Param.authType"
                >
                  <hite-select
                    v-model="config.params.snmpV3Param.authType"
                    :options="[
                      {
                        label: 'SHA',
                        value: 0,
                      },
                      {
                        label: 'MD5',
                        value: 1,
                      },
                      {
                        label: 'SHA256',
                        value: 2,
                      },
                    ]"
                  ></hite-select>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item
                  label="认证密码"
                  prop="snmpV3Param.authPass"
                  key="snmpV3Param.authPass"
                >
                  <hite-input-password
                    v-model="config.params.snmpV3Param.authPass"
                    placeholder="请输入"
                    :maxlength="255"
                    :always-encrypted="
                      $$hiteConfig.global.config.isHideCredPwdSwitch
                    "
                  ></hite-input-password>
                </hite-form-item>
              </hite-col>
              <template v-if="config.params.snmpV3Param.security == 3">
                <hite-col :span="12">
                  <hite-form-item
                    label="加密协议"
                    prop="snmpV3Param.privType"
                    key="snmpV3Param.privType"
                  >
                    <hite-select
                      v-model="config.params.snmpV3Param.privType"
                      :options="[
                        {
                          label: 'DES',
                          value: 0,
                        },
                        {
                          label: 'DESEDE',
                          value: 1,
                        },
                        {
                          label: 'AES128',
                          value: 2,
                        },
                        {
                          label: 'AES192',
                          value: 3,
                        },
                        {
                          label: 'AES256',
                          value: 4,
                        },
                      ]"
                    ></hite-select>
                  </hite-form-item>
                </hite-col>

                <hite-col :span="12">
                  <hite-form-item
                    label="加密密码"
                    prop="snmpV3Param.privPass"
                    key="snmpV3Param.privPass"
                  >
                    <hite-input-password
                      v-model="config.params.snmpV3Param.privPass"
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

            <!-- <template v-if="config.params.handlerType == 4">
              <hite-col :span="12">
                <hite-form-item
                  label="数据类型"
                  prop="snmpSetParam.dataType"
                  key="snmpSetParam.dataType"
                >
                  <hite-select
                    v-model="config.params.snmpSetParam.dataType"
                    enum="snmp_data_type"
                  ></hite-select>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item
                  label="值"
                  prop="snmpSetParam.value"
                  key="snmpSetParam.value"
                >
                  <hite-input
                    v-model="config.params.snmpSetParam.value"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
            </template> -->

            <hite-col :span="12">
              <hite-form-item
                label="超时时间(毫秒)"
                prop="timeout"
                key="timeout"
              >
                <el-input-number
                  v-model="config.params.timeout"
                  :min="500"
                  :max="30000"
                  :controls="false"
                  placeholder="请输入"
                  style="width: 100%"
                />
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
    <hite-dialog
      title="访问凭据"
      :visible.sync="dialogVisitKeyVisible"
      key="visitKey-dialog"
      width="90%"
      height="80%"
      @close="dialogVisitKeyVisible = false"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table
            ref="visitKeyTable"
            v-model="visitKeyTableConfig"
            :page="visitKeyPage"
            @load="visitKeyLoadPage"
          >
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogVisitKeyVisible = false"
          >取消</hite-button
        >
        <hite-button @click="confirmVisitKey">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import { getString } from "@/utils/index";
import ToolExecutor from "@/api/operation/toolExecutor.js";
import credentialService from "@/api/monitor/credentialService";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import ipPicker from "@/app/components/ip-picker/index.vue";
import { validateIp } from "@/components/hite/ip/rule";
import { getDefaultConfig } from "../utils/config";
import { versionOpts } from "../utils/constant";
import screen from "../screen/index.vue";
import { getSnmpConnConfig } from "../utils/config";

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
      versionOpts,
      rules: {
        port: [
          { required: true, message: "不能为空", trigger: ["blur", "change"] },
        ],
        ipAddress: [
          {
            required: true,
            message: "请输入IP地址",
            trigger: "change",
            validator: validateIp,
          },
        ],
        version: [
          { required: true, message: '请选择协议类型', trigger: 'change' }
        ],
        readCommunity: [
          { required: true, message: "不能为空", trigger: ["blur", "change"] },
        ],
        // writeCommunity: [
        //   { required: true, message: "不能为空", trigger: ["blur", "change"] },
        // ],
        "snmpV3Param.userName": [
          { required: true, message: "不能为空", trigger: ["blur", "change"] },
        ],
        "snmpSetParam.value": [
          { required: true, message: "不能为空", trigger: ["blur", "change"] },
        ],
        "snmpV3Param.authType": [
          { required: true, message: "不能为空", trigger: ["blur", "change"] },
        ],
        "snmpV3Param.authPass": [
          { required: true, message: "不能为空", trigger: ["blur", "change"] },
        ],
        "snmpV3Param.privType": [
          { required: true, message: "不能为空", trigger: ["blur", "change"] },
        ],
        "snmpV3Param.privPass": [
          { required: true, message: "不能为空", trigger: ["blur", "change"] },
        ],
      },
      executing: false,
      messages: [],
      dialogVisitKeyVisible: false,
      visitKeyPage: [],
      visitKeyTableConfig: {
        selectMode: "single",
        refresh: {
          topics: "monitor_credential",
        },
        columns: [
          {
            name: "name",
            label: "凭据标识",
            width: 100,
            type: "router",
            router: { name: "visitKeyDetail", params: "name" },
          },
          {
            name: "protocol",
            label: "协议类型",
            type: "enum",
            enum: "monitor_credential_protocol",
            width: 100,
            search: false,
          },
          {
            name: "resourceClass",
            label: "资源类型",
            type: "meta",
            width: 120,
          },
          { name: "description", label: "描述", width: 150, sortable: false },
          {
            name: "flag",
            label: "标记",
            type: "enum",
            enum: "system_flag",
            width: 80,
            widthFixed: true,
          },
          {
            name: "updatedTime",
            label: "更新时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
        ],
        sort: { column: "updatedTime", order: "desc" },
      },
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
  watch: {
    "config.props.visitKeyItems": {
      handler(val) {
        if (val) {
          this.handleVisitKeyChange(val);
        }
      },
      immediate: true,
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
    resetVisitKeyItems() {
      const defaultConfig = getSnmpConnConfig();
      this.config.props.visitKeyItems = defaultConfig.props.visitKeyItems;
      this.config.params.version = defaultConfig.params.version;
      this.config.params.snmpVersion = "2c";
      this.config.params.readCommunity = defaultConfig.params.readCommunity;
      this.config.params.writeCommunity = defaultConfig.params.writeCommunity;
      this.config.params.snmpV3Param = defaultConfig.params.snmpV3Param;
    },
    closeVisitKey() {
      this.resetVisitKeyItems();
    },
    confirmVisitKey() {
      const selectedVisitKey = this.$refs.visitKeyTable.getSelection();
      if (selectedVisitKey == null) {
        this.$message({
          message: "请选择访问凭据",
          type: "warning",
        });
        return;
      }

      this.config.props.visitKeyItems = selectedVisitKey;

      this.dialogVisitKeyVisible = false;
    },
    handleVisitKeyChange() {
      const ifSnmp = this.config.props.visitKeyItems.protocol == "snmp";

      if (ifSnmp) {
        const ifV1 = this.config.props.visitKeyItems?.parameters?.snmpVersion === "1";
        const ifV1OrV2 = this.config.props.visitKeyItems?.parameters?.snmpVersion === "2c";
        const ifV3 = this.config.props.visitKeyItems?.parameters?.snmpVersion === "3";
        if (ifV1) {
          this.config.params.version = 1;
          this.config.params.snmpVersion = "1";
          this.config.params.port =
            this.config.props.visitKeyItems.parameters.port;
          this.config.params.readCommunity =
            this.config.props.visitKeyItems.parameters.communityRead;
          this.config.params.writeCommunity =
            this.config.props.visitKeyItems.parameters.communityWrite;
        } else if (ifV1OrV2) {
          this.config.params.version = 2;
          this.config.params.snmpVersion = "2c";
          this.config.params.port =
            this.config.props.visitKeyItems.parameters.port;
          this.config.params.readCommunity =
            this.config.props.visitKeyItems.parameters.communityRead;
          this.config.params.writeCommunity =
            this.config.props.visitKeyItems.parameters.communityWrite;
        } else if (ifV3) {
          this.config.params.version = 3;
          this.config.params.snmpVersion = "3";
          this.config.params.port =
            this.config.props.visitKeyItems.parameters.port;
          this.config.params.snmpV3Param.userName =
            this.config.props.visitKeyItems.parameters.username;
          this.config.params.snmpV3Param.security =
            this.config.props.visitKeyItems.parameters.security;
          this.config.params.snmpV3Param.authType =
            this.config.props.visitKeyItems.parameters.authType;
          this.config.params.snmpV3Param.authPass =
            this.config.props.visitKeyItems.parameters.authPass;
          this.config.params.snmpV3Param.privType =
            this.config.props.visitKeyItems.parameters.privType;
          this.config.params.snmpV3Param.privPass =
            this.config.props.visitKeyItems.parameters.privPass;
        }
        console.log(
          "this.config.props.visitKeyItems:",
          this.config.props.visitKeyItems
        );
      }
    },
    async handleCredentialSelect(credential) {
      if (credential) {
        this.config.props.visitKeyItems = credential;
      } else {
        this.resetVisitKeyItems();
        this.$nextTick(() => {
          this.$refs.form.clearValidate();
        });
      }
    },
    ipPickerResourceChange({ credentials, sampling }) {
      const { snmp: credential } = credentials;
      this.handleCredentialSelect(credential);

      if (sampling) {
        this.config.params.samplingId = sampling.appId;
      }
    },
    visitKeyLoadPage(config) {
      if (!config) {
        config = { filters: [] };
      }
      config.filters.push({
        column: "protocol",
        comparison: "IN",
        params: ["snmp", "snmpv3"],
        condition: "AND",
      });
      credentialService.page(config).then((res) => {
        if (res.status == 200) {
          this.visitKeyPage = res.data.rows;
          this.visitKeyTableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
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
      this.validate().then(() => {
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
    async exportResult() {
      const { action } = await this.$commonHiteConfirm({ text: "确认导出执行结果吗?" });
      if (action === "cancel") return;

      const text = this.messages.join("\n");
      const filename = `snmp测试-${this.config.params.ipAddress}-执行结果`;

      this.$downloadTXT({ filename, text });
    },
    async clearResult() {
      const { action } = await this.$commonHiteConfirm({ text: "确认清除执行结果吗?" });
      if (action === "cancel") return;

      this.messages = [];
    },
    connected() {
      this.addMessage("开始执行!");
      this.toolExecutor.send(this.config.params);
    },
    onMsg(msg) {
      const ifHasTableViewString = msg.startsWith("table@");

      if (ifHasTableViewString) return;

      this.addMessage(msg);
    },
    onError(msg) {
      this.addMessage("错误: " + msg.content);
    },
    disconnected(e) {
      this.addMessage("执行完成!");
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
  .version-wrapper {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    ::v-deep {
      &>.hite-select {
        .el-input__inner {
          border-top-right-radius: 0;
          border-bottom-right-radius: 0;
        }
      }
    }
    .visitKey-btn {
      width: 34px;
      height: 32px;
      border-top: 1px solid var(--input__inner-disabled-border);
      border-right: 1px solid var(--input__inner-disabled-border);
      border-bottom: 1px solid var(--input__inner-disabled-border);
      text-align: center;
      border-radius: 0 4px 4px 0;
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
