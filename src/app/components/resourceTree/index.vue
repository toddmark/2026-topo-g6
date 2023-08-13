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
   },
   watch: {
     filterText(val) {
       this.$refs.tree.filter(val);
     },
   },
   created() {
     this.init();
   },
   methods: {
     getData() {
       this.treeData = this.$store.getters.resourceMeta["Resource"].children
     },
     reload() {
       this.getData()
     },
     init() {
        this.treeData = this.$store.getters.resourceMeta["Resource"].children
        if (this.treeData && this.treeData.length > 0) {
          const firstLeaf = this.getFirstLeaf(this.treeData[0])
          this.$emit('getFirstLeaf', firstLeaf)
        } 
     },
     getFirstLeaf(data) {
       if (!data.children || data.children.length === 0 ) {
         return data
       } else {
         return this.getFirstLeaf(data.children[0])
       }
     },
     filterNode(value, data) {
       if (!value) return true;
       return data.label.indexOf(value) !== -1;
     },
     setCurrentKey(key) {
       this.$refs.tree.setCurrentKey(key);
     },
   }
 }
</script>
<style lang="scss" scoped>
 .tree-container{
   height: 100%;
   background: var(--main-wrapper-bg);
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