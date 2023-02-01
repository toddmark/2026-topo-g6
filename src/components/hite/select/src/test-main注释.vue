<template>
    <el-select
      v-model="selValue"
      placeholder="请选择"
      :size="size"
      @change="changeHandle"
      :multiple="multiple"
      :disabled="disabled"
      :clearable="clearable"
      style="width: 100%"
  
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
  //import { dict } from "@/http/modules/comm";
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
      size: {
        type: String,
        default: "small"
      },
      selection: {
        type: String,
        default: "failed"
      },
      // code: {
      //   type: String,
      //   required: true,
      // },
      value: {
        //type: [String, Array],
        type: String,
        default: "",
      },
    },
  
    data() {
      return {
        options: [],
        selValue: this.value
      };
    },
    //watch用来监听数据的变化，一旦发生变化可以执行一些其他操作 
    //watch就是当值第一次绑定的时候，是不会执行监听函数的，只有值诞生改变才会执行。
    watch: {
      // code(val) {
      //   this.listDict();
      // },
      // options(val) {
      //   // console.log(val);
      // },
      //解决最开始不能回填的问题
      value(val) {
        // 监听 value 属性的数据变化，value是prop里传过来的值
          // 作用 : 只要 value 的值发生变化,这个方法就会被调用
          // 第一个参数val : 新值
          // 第二个参数没有 : 旧值,之前的值
  
        // 优化记录：回填赋值时增加 '' (this.selValue = '' + val)解决数字字典值不能回填的问题，即强制转成字符
        // 在之前监听回显值变化赋值回填值之外在下拉数据读取完成后赋值回填值，解决部分场景不能回填选中值的问题
        this.selValue = val;
      },
    },
    created() {},
    mounted() {
      this.listDict();
    },
    methods: {
      changeHandle(val) {
        //console.log("succcccccccccccccccess")
        // console.log(typeof(val))
        this.$emit("input", val); //值回显父组件
        this.$emit("change", val);// change事件
      },
      listDict() {
        const dictionaryCache = JSON.parse(localStorage.getItem('dictionary'))
        //console.log("ka!!!!!!!!!!!!!!!!!!!!")
        //console.log(this.enum)
        //console.log(dictionaryCache)
        //console.log(dictionaryCache[this.enum].options[0])
        this.options = dictionaryCache[this.selection].options
        this.selValue = this.value;
        // for(let i=0;i<this.options.length;i++){
        //   //this.options.push(temp[i])
        //   console.log(this.options[i])
        // }
        
  
  
        // dict({ code: this.code }).then((res) => {
        //   if (res.code == 200) {
        //     this.options = res.data;
        //     this.selValue = this.value;
        //   }
        // });
      },
    },
  };
  </script>