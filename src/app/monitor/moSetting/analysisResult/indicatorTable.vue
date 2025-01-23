<template>
  <div>
    <!-- -->
    <hite-dialog
      title="动作"
      :visible.sync="visible"
      width="1000px"
      height="80%"
      @close="visible = false"
    >
      <div class="dialog-wrapper">
        <div :class="twoTable ? 'w50' : ''">
          <hite-static-table
            ref="Table"
            no-hover
            :value="forthTable"
            :config="forthTableConfig"
          >
          </hite-static-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="visible = false">取消</hite-button>
        <hite-button @click="confirm">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
export default {
  name: "HportalIndicatorTable",
  props: {},
  data() {
    return {
      visible: false,
      forthTable: [],
      forthTableConfig: {
        selectMode: "null",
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
      twoTable: false,
    };
  },

  computed: {
  },

  mounted() {},

  methods: {
    showTable(data) {
      this.twoTable = data.flow;
      this.visible = true;
    },

    confirm() {},
  },
};
</script>

<style lang="scss" scoped>
.w50 {
  width: 50%;
}
</style>
