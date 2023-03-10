<template>
  <el-radio-group 
    v-model="selValue" 
    :size="size" 
    :fill="fill" 
    :textColor="textColor" 
    :disabled="disabled"
    @change="change"
  >
    <el-radio :label="item.value" v-for="item in radioOptions" :key="item.value">{{ item.label }}</el-radio>
  </el-radio-group>
</template>
<script>
  export default {
    name: 'HiteRadioGroupEnum',
    componentName: 'HiteRadioGroupEnum',
    props: {
      value: {},
      size: String,
      fill: String,
      textColor: String,
      disabled: Boolean,
      enum: {
        type: String,
        default: "failed"
      },
    },
    data() {
      return {
        radioOptions: []
      }
    },
    computed: {
      selValue: {
        get() {
          return this.value
        },
        set(v) {
          this.$emit('input', v)
        }
      }
    },
    created() {
      this.init()
    },
    methods: {
      init() {
        //const dictionaryCache = JSON.parse(localStorage.getItem('dictionary'))
        const dictionaryCache = this.$store.getters.dictionaryInfo
        this.radioOptions = dictionaryCache[this.enum].options
        for(let i=0;i<this.radioOptions.length;i++){
            if(this.selValue == this.radioOptions[i].value){
              this.selValue = this.radioOptions[i].value
            }
        }
      },
      change(model) {
        this.$emit('change', model);
      },
    }
  }
</script>