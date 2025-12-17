<template>
  <hite-dialog
    title="工业大屏设置"
    :visible.sync="visible"
    :append-to-body="true"
    width="60%"
    top="10vh"
    @close="closeDialog"
  >
    <hite-form
      :model="form"
      label-position="right"
      label-width="200px"
      ref="form"
      class="widescreen-form"
      v-loading="loading"
    >
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="标题" prop="period">
            <hite-input v-model="form.title" />
          </hite-form-item>
        </hite-col>
        <hite-col :span="12"> </hite-col>
      </hite-row>
    </hite-form>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="closeDialog">取消</hite-button>
      <hite-button @click="confirmDialog">确认</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
import settingService from "@/api/monitor/settingService.js";

export default {
  name: "HportalTopoConfig",
  props: {
    title: String,
  },
  watch: {
    visible(newVal) {
      if (newVal) {
        this.form.title = this.title;
      }
    },
    title(newVal) {
      if (newVal) {
        this.form.title = newVal;
      }
    },
  },

  data() {
    return {
      visible: false,
      form: {
        title: "",
      },
      loading: false,
    };
  },

  mounted() {},

  methods: {
    hasSubnetAuth() {
      return this.$store.getters.roles.includes("subnetTopology");
    },
    confirmDialog() {
      this.closeDialog();
      if (this.form) {
        settingService
          .set("industrial_widescreen_title", JSON.stringify(this.form))
          .then((res) => {
            window.location.reload();
          });
      }
    },
    closeDialog() {
      this.visible = false;
    },
  },
};
</script>
<style lang="scss" scoped>
.widescreen-form {
  padding-top: 15px;

  .time {
    display: flex;
    justify-content: flex-start;
    align-items: center;

    .time-picker {
      flex: 1;
    }

    ::v-deep {
      .el-input__prefix {
        line-height: 32px;
      }
    }

    .separator {
      color: var(--basic-font-color);
      padding-left: 2px;
      padding-right: 2px;
    }
  }
}
</style>
