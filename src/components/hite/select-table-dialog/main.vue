<template>
  <hite-dialog
    class="common-dialog select-table-dialog"
    :visible="visible"
    :title="title"
    :width="width"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <hite-main-table
        ref="table"
        v-bind="tableOptions"
        v-on="$listeners"
        v-model="tableConfig"
        :page="page"
      >
      </hite-main-table>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="confirm">{{
        cfmText
      }}</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
import { title } from "@/settings";

export default {
  name: "HiteSelectTableDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: `选择`,
    },
    width: {
      type: String,
      default: "800px",
    },
    loading: {
      type: Boolean,
      default: false,
    },
    cfmBtnLoading: {
      type: Boolean,
      default: false,
    },
    tableConfig: {
      type: Object,
      default: () => {},
    },
    page: {
      type: Array,
      default: [],
    },
    tableOptions: {
      type: Object,
      default: () => ({}),
    },
    cfmText: {
      type: String,
      default: "确定",
    },
  },
  computed: {},
  methods: {
    close() {
      this.$emit("close");
    },
    confirm() {
      const data = { selection: this.$refs.table.getSelection() };
      this.$emit("confirm", data);
    },
  },
};
</script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 16px;
}
</style>
