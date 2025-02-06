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
            <hite-enum
              v-if="data.column.name =='level'"
              :style="{color: getLevelColor(data.row.level)}"
              :value="data.row.level"
              enum="fa_level"
            ></hite-enum>
            <span v-if="data.column.name =='value'">{{data.row.value != null && data.row.value !== ''? (data.row.value + data.row.unit): ''}}</span>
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
  name: "indicatorTable",
  data() {
    return {
      title: '',
      visible: false,
      forthTable: [],
      forthTableConfig: {
        selectMode: "null",
        tableHeight: 600,
        columns: [
          {
            name: "level",
            label: "等级",
            type: "enum",
            enum: "fa_level",
            sortable: false,
          },
          { name: "index", label: "端口名称", sortable: false },
          { name: "value", label: "值", sortable: false },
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
      this.forthTableConfig.columns = [
        {
          name: "level",
          label: "等级",
          type: "template",
          enum: "fa_level",
          sortable: false,
        },
        { name: nodeInfo.item, label: nodeInfo.label, sortable: false },
        { name: "value", label: "值", type: "template", sortable: false },
      ]
      this.forthTable = data.map(d => ({
        level: d.level,
        [nodeInfo.item]: d.index,
        value: d.value,
        unit: nodeInfo.unit
      }))
      this.visible = true;
    },
    getLevelColor(level) {
      return getLevelColor(level)
    },
  },
};
</script>

<style lang="scss" scoped>
.w50 {
  width: 50%;
}
</style>
