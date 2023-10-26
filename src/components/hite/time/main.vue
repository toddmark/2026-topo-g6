<template>
  <el-input :value="display" disabled>
  </el-input>
</template>

<script>
  export default {
    name: 'HiteShowTime',
    props: {
      value: [String, Number, Date],
      format:{
        type: String,
        default:"YYYY-MM-DD HH:mm:ss"
      },
      type:{
        type: String,
        default:"time"
      },
    },
    data(){
      return {
        display:""
      }
    },
    watch:{
      value:{
        handler(v){
          this.display = this.__formatTime(v, this.format);
        },
        immediate:true
      }
    },
    computed: {
    },
    methods: {
    }
  };
</script>