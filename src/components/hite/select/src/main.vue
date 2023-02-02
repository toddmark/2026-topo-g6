<template>
  <el-select
    v-model="selValue"
    :placeholder="placeholder"
    :size="size"
    @change="changeHandle"
    :multiple="multiple"
    :disabled="disabled"
    :clearable="clearable"

  >
    <el-option
      v-for="item in options"
      :key="item.id"
      :label="item.label"
      :value="item.value"
    ></el-option>
    <slot></slot>
  </el-select>
</template>

<script>
export default {
  name: "hite-select",
  props: {
    multiple: {
      type: Boolean,
      default: false
    },
    clearable: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    placeholder: {
      type: String,
      default: ""
    },
    size: {
      type: String,
      default: "mini"
    },
    enum: {
      type: String,
      default: "failed"
    },
    option: {
      type: Array,
      default: () => []
    },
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

  watch: {
    //1.监听v-model的值有变化，就随之变化，2.防止父组件的v-model是异步值
    value(val) {
      console.log("进入watch")
      this.selValue = val;
      this.listDict();
    },
  },
  mounted(){
    console.log("进入mounted")
    this.listDict();
  },
  methods: {
    changeHandle(val) {
      console.log("进入changeHandle")
      this.$emit("input", val); //值回显父组件
      this.$emit("change", val);// change事件
    },
    listDict() {
      
      
      //读不到enum属性，暂时没加key属性
      if(this.enum == "failed" && this.option.length !=0){
        //console.log("1")
        this.options=[]
        for (let val of this.option.values()){        
          this.options.push({label:val,value:val})
        }

      //读不到option属性
      }else if(this.enum != "failed" && this.option.length ==0){
        //console.log("2")
        const dictionaryCache = JSON.parse(localStorage.getItem('dictionary'))
        this.options = dictionaryCache[this.enum].options
        for(let i=0;i<this.options.length;i++){
          if(this.selValue == this.options[i].value){
            this.selValue = this.options[i].label
          }
      }
      }else if(this.enum == "failed" && this.option.length ==0){
        //console.log("3")
        this.$message({
              message: '建议不使用hiteselect组件:',
              type: 'error'
            });
      }
      //this.selValue = this.value;
      else{
        //console.log("4")
        this.$message({
              message: 'hiteselect组件使用错误:',
              type: 'error'
            });
      } 

      
    },
  },
};
</script>