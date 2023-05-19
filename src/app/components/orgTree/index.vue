<template>
   <div class="tree-container">
      <div class="search-wrapper">
        <hite-input
          placeholder="关键词搜索"
          v-model="filterText"
          style="flex: 1; height: 32px;"
        >
          <svg-icon icon-class="search" slot="suffix" class-name="icon-search" />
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
          :filter-node-method="filterNode"
          @node-click="nodeClick"
          ref="tree">
        </hite-tree>
      </div>
    </div>
</template>
<script>
  import orgService from '@/api/systemSetting/org/orgService';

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
            if(this.nodeId != null && this.nodeId != '') {
              this.$refs.tree.setCurrentKey(this.nodeId)
            }
          })
        });
      },
      getData() {
        return orgService.queryOrgTree().then(res => {
          this.treeData = []
          res.data && res.data.length > 0 && this.initLabel(res.data)
          this.treeData = res.data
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
      filterNode(value, data) {
        if (!value) return true;
        return data.name.indexOf(value) !== -1;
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
    background: #2C303B;
    margin-right: 5px;
    border-radius: 8px 8px 8px 8px;
    opacity: 1;
    // border: 1px solid #3D4355;
    font-size: 14px;
    font-weight: 400;
    color: #FFFFFF;
    line-height: 22px;
    // padding: 20px 16px;
    display: flex;
    flex-direction: column;
    .search-wrapper {
      display: flex;
      align-items: center;
      margin-bottom: 11px;
      .el-icon {
        font-size: 16px;
        padding: 5px;
        margin-left: 5px;
      }
    }
    .tree-wrapper {
      flex: 1;
      overflow: auto;
      .filter-tree {
        background-color: transparent;
      }
    }
  }
</style>