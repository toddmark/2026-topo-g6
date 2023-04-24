<template>
  <span
  >
  {{ this.selValue }}
    <slot></slot>
  </span>
</template>

<script>
export default {
  name: "hite-enum",
  props: {
    enum: {
      type: String,
      default: "failed"
    },
    value: {
      type: String | Number | Boolean,
      default: "",
    },
    options: {
      type: Array,
      default: () => [],
    },
  },

  data() {
    return {
      finalOptions: [],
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
    }
  },
  //不会有异步数值变化，value是scope.row.flag
  mounted(){
    this.listDict();
  },
  methods: {
    listDict() {
      if (this.enum != "failed" && this.options.length == 0) {
        const dictionaryCache = this.$store.getters.dictionaryInfo
        //做个判断是否不存在
        //try{
          this.finalOptions = dictionaryCache[this.enum].options
        // }       
        // catch (error) {
        //   console.log("options不存在")
        // }
        for (let i = 0; i < this.finalOptions.length; i++) {
          if (this.selValue == this.finalOptions[i].value) 
            this.selValue = this.finalOptions[i].label;
        }
      }else if(this.enum == "failed" && this.options.length !=0){
        for (let val of this.options)
          if (this.selValue == val.value) 
            this.selValue = val.label;
      }else if(this.enum == "failed" && this.options.length ==0){
        console.log("建议不要这样使用hiteenum组件:")
      }else{
        this.$message({
              message: 'hiteenum组件使用错误:',
              type: 'error'
            });
      }
    },
    // changeType(val,enumValue) {
    //   if (val.dataType === "number"){
    //     enumValue = +enumValue;
    //   } else if (val.dataType === "boolean" && enumValue === "true"){
    //     enumValue = true;
    //   }else if (val.dataType === "boolean" && enumValue === "false"){
    //     enumValue = false;
    //   }
    //   return enumValue
    // },
  },
};
</script>