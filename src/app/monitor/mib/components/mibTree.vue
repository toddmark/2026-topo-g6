<template>
  <div class="mibtree-container">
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
        class="filter-tree mib-tree"
        :props="defaultProps"
        :highlight-current="true"
        :expand-on-click-node="false"
        lazy
        :load="loadNode"
        node-key="nodeId"
        :default-expand-all="false"
        :filter-node-method="filterNode"
        :render-content="renderContent"
        @node-click="nodeClick"
        @node-expand="nodeExpand"
        ref="tree"
        v-if="showTree"
      >
      </hite-tree>
    </div>
    <hite-beeper type="websocket" topics="mib_change" @beep="reload"></hite-beeper>
  </div>
</template>
<script>
import mibService from "@/api/monitor/mibService.js";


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
      this.$refs.tree.filter(val);
    },
    currNodeId(val) {
      this.$refs.tree.setCurrentKey(val);
    }
  },
  created() {
    const dictionaryManufacturer = this.$store.getters.dictionaryInfo.network_manufacturer
    this.manufacturerOptions['common'] = '公共MIB库'
    this.manufacturerOptions['other'] = '其他'
    dictionaryManufacturer.options.forEach(op => {
      this.manufacturerOptions[op.value] = op.label
    })
    // this.reload();
  },
  methods: {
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
    nodeExpand() {
      this.$nextTick(() => {
        if(this.filterText != null && this.filterText !== '') {
          this.$refs.tree.filter(this.filterText);
        }
      })
    },
    loadNode(node, resolve) {
      if (node.level === 0) {
          mibService.queryMibManufacture().then(res => {
          this.treeData = []
          if(res.data) {
            let commonManufacturer = null
            let otherManufacturers = null
            for(const entry of Object.entries(res.data)) {
              if (entry[0] === 'common') {
                commonManufacturer = entry
              } else if (entry[0] === 'other') {
                otherManufacturers = entry
              } else {
                this.treeData.push({
                  nodeId: entry[0],
                  iconType: "manufacturer",
                  id: entry[0],
                  label: this.manufacturerOptions[entry[0]] != null? this.manufacturerOptions[entry[0]]: entry[0],
                  isLeaf: entry[1] && entry[1].length > 0? false: true,
                  childModels: entry[1] && entry[1].length > 0? entry[1].map(e => ({
                    manufacturerId: entry[0],
                    nodeId: e.id,
                    id: e.id,
                    label: e.mibName,
                    iconType: 'document',
                    isLeaf: e.containsChild? false: true
                  })): []
                })
              }
            }
            if(commonManufacturer != null) {
              this.treeData.unshift({
                nodeId: commonManufacturer[0],
                iconType: "manufacturer",
                id: commonManufacturer[0],
                label: this.manufacturerOptions[commonManufacturer[0]] != null? this.manufacturerOptions[commonManufacturer[0]]: commonManufacturer[0],
                isLeaf: commonManufacturer[1] && commonManufacturer[1].length > 0? false: true,
                childModels: commonManufacturer[1] && commonManufacturer[1].length > 0? commonManufacturer[1].map(e => ({
                  manufacturerId: commonManufacturer[0],
                  nodeId: e.id,
                  id: e.id,
                  label: e.mibName,
                  iconType: 'document',
                  isLeaf: e.containsChild? false: true
                })): []
              })
            }
            if (otherManufacturers != null) {
              this.treeData.push({
                nodeId: otherManufacturers[0],
                iconType: "manufacturer",
                id: otherManufacturers[0],
                label: this.manufacturerOptions[otherManufacturers[0]] != null? this.manufacturerOptions[otherManufacturers[0]]: otherManufacturers[0],
                isLeaf: otherManufacturers[1] && otherManufacturers[1].length > 0? false: true,
                childModels: otherManufacturers[1] && otherManufacturers[1].length > 0? otherManufacturers[1].map(e => ({
                  manufacturerId: otherManufacturers[0],
                  nodeId: e.id,
                  id: e.id,
                  label: e.mibName,
                  iconType: 'document',
                  isLeaf: e.containsChild? false: true
                })): []
              })
            }
          }
          resolve(this.treeData)
        })
      } else if (node.level === 1 || node.level > 2) {
        if(node.data && node.data.childModels && node.data.childModels.length > 0) {
          resolve(node.data.childModels)
        } else {
          resolve([])
        }
      } else if (node.level === 2){
        mibService.queryMibTree(node.data.id).then(res => {
          if(res.status == 200) {
            if(res.data != null) {
              this.recursionNodes([res.data], node.data.id, node.parent.data.id)
              resolve([res.data])
              this.$nextTick(() => {
                if(this.filterText != null && this.filterText !== '') {
                  this.$refs.tree.filter(this.filterText);
                }
              })
            } else {
              resolve([])
            }
          } else {
            resolve([])
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      }
    },
    recursionNodes(arr, baseId, manufacturerId) {
      arr.forEach(item => {
        item.manufacturerId = manufacturerId
        item.nodeId = baseId + '#' + item.id
        if (item.smiType == 'OBJECT-IDENTIFIER' || (item.childModels && item.childModels.length > 0)) {
          item.iconType = 1
        } else {
          item.iconType = 2
        }
        item.isLeaf = item.childModels && item.childModels.length > 0? false: true,
        item.childModels && item.childModels.length > 0 && this.recursionNodes(item.childModels, baseId, manufacturerId)
      })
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
