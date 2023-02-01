<template>
    <el-input
      :value="selValue"
      :disabled="disabled"
    >
      <slot></slot>
    </el-input>
  </template>
  
  <script>
  export default {
    name: "hite-enum",
    props: {
      disabled: {
        type: Boolean,
        default: false
      },
      enum: {
        type: String,
        default: "failed"
      },
      //v-model使用value来接收
      value: {
        type: String | Number | Boolean,
        default: "",
      },
    },
  
    data() {
      return {
        options: [],
        selValue: this.value
      };
    },
    //this.form.mark会有异步数值变化
    watch: {
      value(val) {
        this.selValue = val;
        this.listDict();
      },
    },
    // mounted(){
    //   this.listDict();
    // },
    methods: {
      listDict() {
        //console.log("进入listDict")
        const dictionaryCache = JSON.parse(localStorage.getItem('dictionary'))
        this.options = dictionaryCache[this.enum].options
        for(let i=0;i<this.options.length;i++){
          if(this.selValue == this.options[i].value){
            this.selValue = this.options[i].label
          }      
        }
  
      },
    },
  };
  </script>