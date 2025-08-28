<template>
  <el-select class="hite-select" v-model="currentValue" filterable placeholder="请选择" clearable :disabled="disabled"
    popper-class="hite-select-popper"
  >
    <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value">
      <span style="float: left">{{ item.label }}</span>
      <span style="float: right;">{{ item.value }}</span>
    </el-option>
  </el-select>
</template>

<script>
export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {
    },
    disabled:{

    }
  },
  data() {
    return {
      currentValue: null,
      options: [],
    }
  },
  created(){
    let dicts = this.$store.getters.dictionaryInfo
    for(let dict of Object.values(dicts)){
      let option = {value: dict.name, label: dict.label};
      this.options.push(option);
    }
  },
  methods: {
  },
  watch:{
    value:{
      handler(v){
        this.currentValue = v;
      },
      immediate: true
    },
    currentValue:{
      handler(v){
        this.$emit("change", v);
      },
    }
  }
}
</script>
