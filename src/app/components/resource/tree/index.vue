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
      <hite-tree class="filter-tree" :data="treeData" :props="defaultProps" :highlight-current="true"
        :expand-on-click-node="false" node-key="name" default-expand-all :filter-node-method="(value, data, node) => this.$filterNode(value, data, node, defaultProps.label)"
        @node-click="nodeClick" ref="tree">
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
    root:{
      require: false,
      default:"Resource"
    },
    ignore:{
      require: false,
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
      let data = JSON.parse(JSON.stringify(this.__getMetaClass(this.root).children));
      if(this.ignore != null && this.ignore != "") {
        data = this.walk(data, "," + this.ignore + ",");
      }
      this.treeData = data;
    },
    walk(data, ignore){
      let res = [];
      if(data != null && data.length > 0){
        for(let item of data){
          if(ignore.indexOf("," + item.name + ",") >= 0){
          }else{
            if(item.children != null && item.children.length > 0){
              item.children = this.walk(item.children, ignore);
            }
            res.push(item);
          }
        }
      }
      return res;
    },
    reload() {
      this.getData()
    },
    init() {
      this.getData();
      if (this.treeData && this.treeData.length > 0) {
        const firstLeaf = this.getFirstLeaf(this.treeData[0])
        this.$emit('getFirstLeaf', firstLeaf)
        const firstAbstractionNode = this.getFirstAbstractionNode(this.treeData[0])
        this.$emit('getFirstAbstractionNode', firstAbstractionNode)
      }
    },
    getFirstLeaf(data) {
      if (!data.children || data.children.length === 0) {
        return data
      } else {
        return this.getFirstLeaf(data.children[0])
      }
    },
    getFirstAbstractionNode(data) {
      if(data.abstraction == '0') {
        return data
      } else if (data.children && data.children.length > 0) {
        for(const child of data.children) {
          return this.getFirstAbstractionNode(child)
        }
      }
    },
    setCurrentKey(key) {
      this.$refs.tree.setCurrentKey(key);
    },
  }
}
</script>
<style lang="scss" scoped>
.tree-container {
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