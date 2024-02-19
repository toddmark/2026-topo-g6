<template>
   <div class="tree-container">
      <div class="search-wrapper">
        <hite-input placeholder="关键字查询" v-model="filterText" class="search-input">
          <div class="search-suffix" slot="suffix">
            <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
          </div>
        </hite-input>
      </div>
      <div class="tree-wrapper">
        <hite-tree
          class="filter-tree"
          :data="treeData"
          :props="defaultProps"
          :highlight-current="true"
          :expand-on-click-node="false"
          node-key="id"
          default-expand-all
          :filter-node-method="(value, data, node) => this.$filterNode(value, data, node, defaultProps.label)"
          @node-click="nodeClick"
          ref="tree">
        </hite-tree>
      </div>
    </div>
</template>
<script>
  import orgService from '@/api/systemSetting/org/orgService';
  import { levelOrderTraversal } from "@/utils/tree";

  export default {
    data() {
      return {
        filterText: '',
        treeData: [],
        defaultProps: {
          children: 'children',
          label: 'label'
        },
      }
    },
    props: {
      nodeClick: {
        type: Function
      },
      nodeId: {
        default: null
      },
      triggerClickOnLoad: {
        type: Boolean,
        default: false,
      }
    },
    watch: {
      filterText(val) {
        this.$refs.tree.filter(val);
      },
    },
    created() {
      this.reload()
    },
    methods: {
      reload() {
        this.getData().then(res => {
          this.$nextTick(() => {
            let { nodeId } = this;

            if(nodeId == null || nodeId == '') {
              nodeId = this.treeData[0].id;
            }

            this.$refs.tree.setCurrentKey(nodeId)
          })
        });
      },
      getData() {
        return orgService.queryOrgTree().then(res => {
          this.treeData = []
          res.data && res.data.length > 0 && this.initLabel(res.data)
          this.treeData = res.data

          if (this.triggerClickOnLoad) {
            let { nodeId } = this;

            if (nodeId == null || nodeId == '') {
              nodeId = this.treeData[0].id;
            }

            let targetData = null;

            levelOrderTraversal({
              root: this.treeData,
              cb: ({ node }) => {
                const finded = node.id === nodeId;

                if (finded) {
                  targetData = node;
                }

                return finded;
              }
            });

            typeof this.nodeClick === "function" && this.nodeClick(targetData);
          }

          localStorage.setItem('treeData', JSON.stringify(this.treeData))
          if (this.treeData && this.treeData.length > 0) {
            const firstLeafId = this.getFirstLeafId(this.treeData[0])
            this.$emit('getFirstLeafId', firstLeafId)
          }
        })
      },
      initLabel(datas) {
        datas.forEach(data => {
          data.label = `${data.name}(${data.count})`
          if(data.children && data.children.length > 0) {
            this.initLabel(data.children)
          }
        })
      },
      getFirstLeafId(data) {
        if (!data.children || data.children.length === 0 ) {
          return data.id
        } else {
          return this.getFirstLeafId(data.children[0])
        }
      },
      remove(data) {
        this.$refs.tree.remove(data)
      },
    }
  }
</script>
<style lang="scss" scoped>
  .tree-container{
    height: 100%;
    background: var(--basic-bg-color);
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
    .tree-wrapper {
      flex: 1;
      overflow: auto;
      .filter-tree {
        background-color: transparent;
      }
    }
  }
</style>