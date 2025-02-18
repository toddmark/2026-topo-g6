<template>
  <div>
    <hite-dialog :title="title" :visible.sync="topoListLocationVisible" width="505px" @close="closeTopoListLocationDialog">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <div class="tips-wrapper">
            <i class="iconfont tips-icon">&#xe681;</i><span class="tips-desc">搜索的IP上联设备存在于多个拓扑图中，请选择要跳转的拓扑图。</span>
          </div>
          <hite-static-table ref="topoListLocationTable" v-model="topoListLocationPage" :config="topoListLocationTableConfig">
          </hite-static-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeTopoListLocationDialog">取消</hite-button>
        <hite-button @click="goTopo">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>

export default {
  name: "topoListLocation",
  components: {
  },
  props: {
    title: String,
    searchLabel: {
      type: String,
      default: ''
    },
    locationData: {
      type: Object,
      default: null
    },
    getLeftTree: Function,
  },
  data() {
    return {
      topoListLocationVisible: false,
      topoListLocationTableConfig: {
        selectMode: "single",
        columns:[
          { name: "label", label: "拓扑图名称", width:120, sortable:false},
        ],
      },
      topoListLocationPage: []
    };
  },
  watch: {
  },
  mounted() {},
  methods: {
    openTopoListLocationDialog(topoListLocationPage) {
      this.topoListLocationPage = topoListLocationPage
      this.topoListLocationVisible = true
    },
    closeTopoListLocationDialog() {
      this.topoListLocationVisible = false
    },
    goTopo() {
      let selection = this.$refs.topoListLocationTable.getSelection();
      if(selection.id == null || selection.id === '') {
        this.$message({
          message: '请选择拓扑图',
          type: 'warning'
        });
        return
      }
      const leftTree = this.getLeftTree()
      leftTree.nodeClick({
        id: selection.id,
        isLeaf: true,
        searchLabel: this.searchLabel,
        locationData: this.locationData
      })
      this.closeTopoListLocationDialog()
    }
  },
};
</script>

<style lang="scss">
  .tips-wrapper {
    height: 32px;
    background: rgba(20,137,244,0.1);
    border-radius: 4px 4px 4px 4px;
    padding: 0 16px;
    margin-bottom: 7px;
    .tips-icon {
      font-weight: 400;
      font-size: 14px;
      line-height: 32px;
      color: #39ADFF;
    }
    .tips-desc {
      color: var(--basic-font-color);
      margin-left: 4px;
      font-size: 14px;
      line-height: 32px;
    }
  }
</style>
