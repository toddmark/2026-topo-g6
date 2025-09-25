<template>
  <div>
    <hite-dialog
      class="common-dialog"
      :visible.sync="config.visible"
      :title="config.tool.label"
      width="600px"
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
            <hite-col :span="24">
              <hite-form-item label="资源" prop="resourceId" key="resourceId">
                <resource-picker
                  v-model="config.params.resourceId"
                  @change="handleResourceChange"
                  :meta="config.props.metaClass"
                  ignore="database,middleware,Link,Subnet,hubDevice,macDevice,unknownSwitch"
                />
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>

      <span slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeTool">取消</hite-button>
        <hite-button type="primary" :loading="started" @click="executeTool"
          >打开</hite-button
        >
      </span>
    </hite-dialog>
  </div>
</template>
<script>
import resourcePicker from "@/app/components/resource/picker/index.vue";

export default {
  name: "Web",
  components: { resourcePicker },
  props: {
    config: {
      type: Object,
    },
  },
  data() {
    return {
      started: false,
      rules: {
        resourceId: [
          { required: true, message: "不能为空", trigger: ["blur", "change"] },
        ],
      },
      webUrl: null,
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
        this.started = false;

        this.$emit("close");
      });
    },
    async executeTool() {
      try {
        await this.validate();

        if (this.webUrl) {
          window.open(`${this.webUrl}`, "_blank");
        } else {
          this.$message.warning("该资源没有web地址");
        }
      } catch (err) {
        console.log(err);
      }
    },
    handleResourceChange(val, content) {
      if (content.webUrl) {
        this.webUrl = content.webUrl;
      } else {
        this.webUrl = null;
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
  .resource-picker {
    .res-picker-reference {
      .el-input-group__append {
        width: 32px;
        padding: 0;
        .append-icon {
          margin: 0;
          padding: 0;
        }
      }
    }
  }
}

.dialog-wrapper {
  padding: 15px;
}
</style>
