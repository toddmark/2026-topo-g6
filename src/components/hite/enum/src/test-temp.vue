<template>
  <el-input
    v-model="selValue"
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
  //watch用来监听数据的变化，一旦发生变化可以执行一些其他操作 
  //watch就是当值第一次绑定的时候，是不会执行监听函数的，只有值诞生改变才会执行。
  watch: {
    //解决最开始不能回填的问题

    //监听v-model,监听父组件传来的数据，当异步数据传到子组件的时候，再去更新子组件
    value(val) {
      // 监听 value 属性的数据变化，value是prop里传过来的值
    	// 作用 : 只要 value 的值发生变化,这个方法就会被调用
    	// 第一个参数val : 新值
    	// 第二个参数没有 : 旧值,之前的值

      // 优化记录：回填赋值时增加 '' (this.selValue = '' + val)解决数字字典值不能回填的问题，即强制转成字符
      // 在之前监听回显值变化赋值回填值之外在下拉数据读取完成后赋值回填值，解决部分场景不能回填选中值的问题
      this.selValue = val;
      this.listDict();
    },
    // enum(val){
    //   console.log('子组件 数据处理',val)
    // }
  },

  methods: {
    listDict() {
      const dictionaryCache = JSON.parse(localStorage.getItem('dictionary'))
      console.log("dsfsdfsfds")
      //console.log(this.selValue)
      console.log(dictionaryCache)
      this.options = dictionaryCache[this.enum].options
      
      for(let i=0;i<this.options.length;i++){
        if(this.selValue == this.options[i].id){
          this.selValue = this.options[i].value
        }
        
      }


      // dict({ code: this.code }).then((res) => {
      //     this.options = res.data;
      //     this.selValue = this.value;
      // });
    },
  },
};
</script>