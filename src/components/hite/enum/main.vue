<template>
  <span>
    {{ this.selValue }}
    <slot></slot>
  </span>
</template>

<script>
import { isEqual } from "lodash";
import store from "@/store/index";
import { getArray } from "@/utils/index";
import { getLeafPathInTree } from "@/utils/tree";

export default {
  name: "hite-enum",
  props: {
    enum: {
      type: String,
      default: "failed"
    },
    value: {
      type: String | Number | Boolean | Array,
      default: "",
    },
    options: {
      type: Array,
      default: () => [],
    },
  },

  data() {
    return {
      selValue: this.value
    };
  },
  watch: {
    value(val) {
      this.selValue = val;
      this.listDict();
    },
    options() {
      this.listDict();
    },
    enum(val) {
      this.listDict();
    },
    disabled(val) {
      this.listDict();
    },
  },
  //不会有异步数值变化，value是scope.row.flag
  mounted(){
    this.listDict();
  },
  methods: {
    listDict() {
      if (this.enum != "failed" && this.enum != "" && this.options.length == 0) {
        const dictionaryCache = store.getters.dictionaryInfo
        let temp = dictionaryCache[this.enum].options
        for (let val of temp) {
          let enumValue = this.changeType(dictionaryCache[this.enum],val.value)
          if (this.value === enumValue)
            this.selValue = val.label;
        }
      }else if((this.enum == "failed" || this.enum == "") && this.options.length !=0){
        if (Array.isArray(this.value)) {
          this.setSelValueByArray();
        } else {
          for (let val of this.options){
              if (typeof val === "object" && "value" in val) {
                if (this.value === val.value){
                  this.selValue = val.label;
                }
              } else if (typeof val === "object" && "name" in val) {
                if (this.value === val.name){
                  this.selValue = val.label;
                }
              }else{
                if (this.value === val){
                  this.selValue = val;
                }
              }
          }
        }
      }else if((this.enum == "failed" || this.enum == "") && this.options.length ==0){
        console.log("建议不要这样使用hiteenum组件:")
      }else{
        this.$message({
              message: 'hiteenum组件使用错误:',
              type: 'error'
            });
      }
    },
    /**
     * 处理数组类型的value值，用于树形结构的路径显示
     * 当value是数组时，表示选中了树形结构中某个叶子节点的完整路径
     * 例如：value = [1, 2, 3] 表示选中了 根节点1 -> 子节点2 -> 叶子节点3 的路径
     */
    setSelValueByArray() {
      // 如果数组为空，显示空字符串
      if (this.value.length === 0) {
        this.selValue = "";
      } else {
        // 在树形options中查找与value路径匹配的叶子节点
        const path = getLeafPathInTree({
          root: this.options, // 树形选项数据
          cb: ({ parentList, node }) => {
            // 判断当前节点是否为叶子节点（没有子节点）
            const isLeaf = getArray(node.children).length === 0;
            // 构建从根节点到当前节点的完整路径值数组
            const pathValue = [...parentList, node].map(
              (item) => item.value
            );
            // 判断是否找到目标：必须是叶子节点且路径值与传入的value完全匹配
            const ifTarget = isLeaf && isEqual(pathValue, this.value);

            return ifTarget;
          },
        });

        // 将路径中每个节点的label用" / "连接，形成面包屑式的显示文本
        // 例如："一级分类 / 二级分类 / 三级分类"
        this.selValue = path.map((item) => item.label).join(" / ");
      }
    },
  },
};
</script>
<style lang="scss" scoped>
  .enum-text {
    display: inline-block;
    color: var(--basic-font-color);
  }
</style>
