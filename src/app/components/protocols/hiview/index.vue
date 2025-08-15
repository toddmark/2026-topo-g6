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
                  :meta="config.props.metaClass || 'hirschmann'"
                  :defaultResourceId="config.props.defaultResourceId"
                  :readonlys="[started, started, started, started]"
                />
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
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
  </div>
</template>

<script>
import ipPicker from "@/app/components/ip-picker/index.vue";
import { validateIp } from "@/components/hite/ip/rule";
import { getString } from "@/utils/index";
import { protocolCheckPromise } from "@/utils/protocolCheck";
import { getDefaultConfig } from "../utils/config";
import { failTip } from "./utils/index";

export default {
  components: {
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
        username: [{ required: true, message: "不能为空", trigger: "change" }],
        password: [{ required: true, message: "不能为空", trigger: "change" }],
      },
      started: false,
    };
  },
  methods: {
    validate() {
      return new Promise((resolve, reject) => {
        let v = this.$refs.form;
        if (v != null && v.validate != null) {
          v.validate((valid, info) => {
            resolve({ valid, info });
          });
        } else {
          resolve({ valid: true });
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
    async executeTool() {
      const { valid } = await this.validate();

      if (!valid) {
        return;
      }

      const ipAddress = getString(this.config.params.ipAddress);
      const username = getString(this.config.params.username);
      const password = getString(this.config.params.password);

      this.started = true;

      // 尝试调用HiView
      const { status } = await protocolCheckPromise({
        uri: `HiViewApp:${ipAddress}?user=${username}&password=${password}`,
      });

      this.started = false;

      if (status === "success") {
        console.log("HiView打开成功！");
      } else if (status === "fail") {
        failTip({ vm: this });
      } else if (status === "unsupported") {
        this.$errorTip(
          "当前浏览器不支持打开HiView，请联系技术人员进行操作指导！"
        );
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
