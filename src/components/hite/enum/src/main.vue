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
    }
  },

  data() {
    return {
      options: [],
      selValue: this.value
    };
  },
  // watch: {
  //   value(val) {
  //     this.selValue = val;
  //     this.listDict();
  //   },
  // },
  //不会有异步数值变化，value是scope.row.flag
  mounted(){
    this.listDict();
  },
  methods: {
    listDict() {
      //console.log("进入listDict")
      const dictionaryCache = JSON.parse(localStorage.getItem('dictionary'))
      //console.log("hhhh")
      //console.log(dictionaryCache)
      //console.log(this.enum)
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