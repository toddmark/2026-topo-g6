<template>
  <div class="mibtree-container" v-loading="loading">
    <div class="search-wrapper">
      <hite-input placeholder="关键字查询" v-model="filterText" class="search-input">
        <div class="search-suffix" slot="suffix">
          <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
        </div>
      </hite-input>
      <slot name="actions"></slot>
    </div>
    <div class="tree-wrapper">
      <hite-tree
        v-if="showTree"
        class="filter-tree mib-tree"
        :data="treeData"
        :props="defaultProps"
        :highlight-current="true"
        :expand-on-click-node="false"
        node-key="nodeId"
        :default-expand-all="false"
        :filter-node-method="filterNode"
        :render-content="renderContent"
        @node-click="nodeClick"
        ref="tree"
      >
      </hite-tree>
    </div>
    <hite-beeper type="websocket" topics="mib_change" @beep="reload"></hite-beeper>
  </div>
</template>

<script>
import mibService from "@/api/monitor/mibService.js";
import DebounceUtil from "@/utils/lodash/debounceUtil";
import { queryAllMibTree } from "./utils/request";


export default {
  data() {
    return {
      filterText: "",
      treeData: [],
      defaultProps: {
        children: "childModels",
        label: "label",
        isLeaf: (data) => {
          return data.iconType === 2 || data.isLeaf;
        },
        disabled: (data, node) => {
          return data.iconType === 'manufacturer'
        }
      },
      showTree: true,
      loading: false,
      debounceUtil: new DebounceUtil(),
      manufacturerOptions: {}
    };
  },
  props: {
    currNodeId: {
      default: null,
    },
    showAction: {
      type: Boolean,
      default: false
    }
  },
  watch: {
    filterText(val) {
      this.debounceUtil.call(this.triggerFilter, val);
    },
    currNodeId(val) {
      this.$refs.tree.setCurrentKey(val);
    }
  },
  created() {
    this.debounceUtil.add(this.triggerFilter, 500);

    const dictionaryManufacturer = this.$store.getters.dictionaryInfo.network_manufacturer
    this.manufacturerOptions['common'] = '公共MIB库'
    dictionaryManufacturer.options.forEach(op => {
      this.manufacturerOptions[op.value] = op.label
    })
    // this.reload();

    this.queryAllMibTree();
  },
  beforeDestroy() {
    this.debounceUtil.removeAll();
    this.debounceUtil = null;
  },
  methods: {
    async queryAllMibTree() {
      const { manufacturerOptions } = this;

      this.loading = true;

      const { success, data, message } = await queryAllMibTree({
        manufacturerOptions,
      });

      this.loading = false;

      if (!success) {
        return this.$errorTip(message);
      }

      this.treeData = data;
    },
    nodeClick(data, node) {
      if(data.iconType === 'manufacturer') {
        this.$refs.tree.setCurrentKey(null)
      } else {
        this.$refs.tree.setCurrentKey(data.nodeId);
      }
      this.$emit('nodeClick', data, node)
    },
    getFirstLeafId(data) {
      if (!data.children || data.children.length === 0) {
        return data.id;
      } else {
        return this.getFirstLeafId(data.children[0]);
      }
    },
    triggerFilter(val) {
      this.loading = true;
      setTimeout(() => {
        this.$refs.tree.filter(val);
        this.loading = false;
      }, 0);
    },
    filterNode(value, data) {
      if (!value) return true;
      if(data.id == 'common') {
        return true;
      }
      // if(data.manufacturerId == 'common') {
      //   return true;
      // }
      return data.label != null && data.label != '' && data.label.toUpperCase().indexOf(value.toUpperCase()) !== -1;
    },
    remove(data) {
      this.$refs.tree.remove(data);
    },
    renderContent(h, { node, data, store }) {
      const iconClass =
        data.iconType == "manufacturer"
          ? "mib-manufacturer"
          : data.iconType == "document"
          ? "mib-document"
          : data.iconType == "1"
          ? "mib-folder"
          : "mib-leaf";
      return (
        <span class="mib-tree-node">
          <span class="tree-node-row">
            <span class="node-icon">
              <svg-icon
                icon-class={iconClass}
                style="width: 14px; height: 14px"
              />
            </span>
            <span class="node-label">{node.label}</span>
            {
              data.iconType == "document" && this.showAction && this.$hasPermission('operation:mib:del') && (
                <span class="node-btns" >
                  <svg-icon icon-class="delete" style="width: 28px;height: 32px;padding: 8px 6px;" class-name="delete" on-click={(e) => this.delMibNode(e, data, node)} />
                </span>
              )
            }
          </span>
        </span>
      );
    },
    delMibNode(e, data, node) {
      if (e.stopPropagation) {
        e.stopPropagation()
      } else {
        e.cancelBubble = true
      }
      this.$hiteConfirm('删除后，会刷新MIB树，未保存的页面数据将丢失，确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        mibService.deleteMib(data.id).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$emit('node-del', data, node)
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    reload() {
      this.showTree = false
      this.$nextTick(() => {
        this.showTree = true
      })
    }
  }
};
</script>
<style lang="scss" scoped>
.mibtree-container {
  height: 100%;
  // background: var(--basic-bg-color);
  margin-right: 5px;
  border-radius: 8px 8px 8px 8px;
  opacity: 1;
  font-size: 14px;
  font-weight: 400;
  color: var(--basic-font-color);
  line-height: 22px;
  // padding: 20px 16px;
  display: flex;
  flex-direction: column;
  .search-wrapper {
    display: flex;
    align-items: center;

    .search-input {
      flex-grow: 1;
      width: 0;
    }

    .btn-wrapper {
      width: 32px;
      height: 32px;
      text-align: center;
      line-height: 32px;
      background: rgba(199, 208, 229, 0.1);
      border: 1px solid var(--basic-border-color);
      border-radius: 4px 4px 4px 4px;
      margin-left: 8px;
      cursor: pointer;
    }
  }
  .tree-wrapper {
    flex: 1;
    overflow: auto;
    .mib-tree {
      background-color: transparent;
      ::v-deep {
        .el-tree-node__content {
          margin-top: 3px;
          margin-bottom: 3px;
        }
        .el-tree-node__children {
          overflow: visible;
        }
      }
    }
    ::v-deep .mib-tree-node {
      height: 32px;
      // padding-top: 3px;
      // padding-bottom: 3px;
      line-height: 32px;
      flex: 1;
      .tree-node-row {
        height: 100%;
        width: 100%;
        display: flex;
        align-items: center;
        font-size: 14px;
        .node-label {
          padding-left: 4px;
          padding-right: 4px;
        }

        .node-btns {
          display: flex;
          align-items: center;
          visibility: hidden;
          margin-left: auto;
          padding-right: 4px;
        }
        &:hover {
          .node-btns {
            visibility: visible;
          }
        }
      }
    }
  }
}
</style>
