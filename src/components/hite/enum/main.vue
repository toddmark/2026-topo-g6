<template>
  <span>
    {{ this.selValue }}
    <slot></slot>
  </span>
</template>

<script>
import store from "@/store/index";
import { isEqual } from "lodash";
import { preorderTraversal } from "@/utils/tree";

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
        for (let val of this.options){
          if (Array.isArray(this.value)) {
            this.setSelValueByArray();
          } else {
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
    setSelValueByArray() {
      const lastValue = this.value[this.value.length - 1];

      preorderTraversal({
        root: this.options,
        cb: ({ node, parentList }) => {
          const isFindedLastValue = node.value === lastValue;

          if (isFindedLastValue) {
            const pathNodes = [...parentList, node];
            const parentValues = pathNodes.map((item) => item.value);
            const equal = isEqual(parentValues, this.value);

            if (equal) {
              this.selValue = pathNodes.map((item) => item.label).join("/");
            }
          }
        },
      });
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
