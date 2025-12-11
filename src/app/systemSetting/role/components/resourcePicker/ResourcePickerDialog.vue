<template>
  <hite-dialog
    title="资源选择"
    :visible.sync="dialogVisible"
    width="70%"
    top="10vh"
    @close="handleClose"
  >
    <hite-main-table
      class="resource-picker-table"
      v-if="dialogVisible"
      ref="resourceTable"
      v-model="resourceTableConfig"
      :page="resourcePage"
      @load="loadResources"
    >
      <template v-slot:row="data">
        <hite-cell-tooltip
          v-if="data.column.name === 'monitorState'"
          :class="getOnlineStatusClassName(data.row.monitorState)"
          :value="__translateByEnum('monitor_state', data.row.monitorState)"
        />

        <hite-enum
          v-if="data.column.name === 'workingState'"
          :class="getWorkingStateColor(data.row.workingState)"
          :value="data.row.workingState"
          :enum="data.column.enum"
        ></hite-enum>
      </template>
    </hite-main-table>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="handleCancel">取消</hite-button>
      <hite-button @click="handleConfirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
import resourceService from "@/api/cmdb/resourceService";
import { resourceTableConfig } from "./utils/config";

export default {
  name: "ResourcePickerDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    resourceIds: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      resourcePage: [],
      resourceTableConfig: resourceTableConfig,
    };
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible;
      },
      set(val) {
        this.$emit("update:visible", val);
      },
    },
  },
  methods: {
    loadResources(config) {
      // 加载所有可选择的资源
      resourceService.pageResource(config, this.resourceIds).then((res) => {
        if (res.status == 200) {
          this.resourcePage = res.data.rows;
          this.resourceTableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },

    handleClose() {
      this.$emit("close");
    },

    handleCancel() {
      this.$emit("cancel");
      this.dialogVisible = false;
    },

    handleConfirm() {
      const selections = this.$refs.resourceTable.getSelection();
      if (selections.length === 0) {
        this.$message.warning("请先选择资源");
        return;
      }
      this.resourcePage = [];
      this.$emit("confirm", selections);
    },

  },
};
</script>

<style lang="scss" scoped>
.resource-picker-table {
  padding-top: 10px;
  padding-left: 15px;
  padding-right: 15px;
}
</style>
