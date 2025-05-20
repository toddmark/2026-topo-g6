<template>
  <hite-dialog
    :title="title"
    :visible.sync="visible"
    width="800px"
    @close="visible = false"
    :appendToBody="false"
  >
    <div class="dialog-wrapper">
      <div class="dialog-table">
        <hite-static-table
          ref="Table"
          :value="forthTable"
          :config="forthTableConfig"
        >
          <template v-slot:row="data">

          </template>
        </hite-static-table>
      </div>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="visible = false">关闭</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
import { getLevelColor } from '@/app/monitor/moSetting/analysisResult/utils/index.js'

export default {
  name: "arpTable",
  data() {
    return {
      title: '',
      visible: false,
      forthTable: [],
      forthTableConfig: {
        selectMode: "null",
        tableHeight: 600,
        columns: [
        ],
      },
    };
  },

  computed: {
  },

  mounted() {},

  methods: {
    showTable(data, nodeInfo) {
      this.title = nodeInfo.label
      this.forthTableConfig.columns = data.columns
      this.forthTable = data.data
      this.visible = true;
    },
  },
};
</script>

<style lang="scss" scoped>
.w50 {
  width: 50%;
}
</style>
