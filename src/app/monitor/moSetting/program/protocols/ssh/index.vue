<template>
  <div>
    <hite-dialog class="common-dialog" :visible.sync="config.visible" :title="config.tool.label" width="1000px" top="20vh" @close="closeTool">
      <div class="protocols-tools-content">
        <hite-form ref="form" :model="config.params" label-width="120px" :disabled="started" :rules="rules">
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="12">
              <hite-form-item label="IP地址" prop="ip" key="ip">
                <ip-picker v-model="config.params.ip" @selection-change="handleIpAddressChange"/>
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
                <hite-input v-model="config.params.parameters.username" placeholder="请输入" :maxlength="50"></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="密码" prop="parameters.password" key="parameters.password">
                <hite-input-password v-model="config.params.parameters.password" type="parameters.password"
                  placeholder="请输入" :maxlength="255"></hite-input-password>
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
          <hite-row v-if="messages && messages.length" :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="24">
              <hite-form-item label="执行结果" key="result">
                <screen :messages="messages"></screen>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeTool">取消</hite-button>
        <hite-button :loading="started" @click="executeTool">执行</hite-button>
      </span>
    </hite-dialog>
  </div>
</template>

<script>
import programService from "@/api/monitor/programService";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import ipPicker from "@/app/components/ip-picker/index.vue";
import { validateIp } from "@/components/hite/ip/rule";
import { fetchCredential } from "@/app/components/protocols/utils/requestWrapper";
import { getDefaultConfig } from "../utils/config";
import screen from "../screen/index.vue";

export default {
  components: {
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
      started: false,
      messages: [],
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
      this.$nextTick(() => {
        this.config.tool = {};
        this.config.params = {};
        this.messages = [];
        this.started = false;

        this.$emit("close");
      });
    },
    executeTool() {
      this.validate()
        .then(() => {
          const reqData = this.config.params;
          this.started = true;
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
              this.started = false;
            });
        })
        .catch(() => {});
    },
    addMessage(message) {
      this.messages.push(message);
    },
    async handleIpAddressChange(selectedItem) {
      const resourceId = selectedItem.id;
      const res = await fetchCredential({ resourceId, type: "ssh" });

      if (!res) return;

      this.config.params.parameters.username = res.data.parameters.username;
      this.config.params.parameters.password = res.data.parameters.password;
      this.config.params.parameters.port = res.data.parameters.port;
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
</style>
