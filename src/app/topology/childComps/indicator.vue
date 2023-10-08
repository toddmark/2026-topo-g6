<template>
  <hite-row>
    <hite-col :span="24">
      <hite-select v-model="currentValue.name" :options="options"></hite-select>
    </hite-col>
    <hite-col :span="24" v-if="config != null">
      <el-slider v-model="currentValue.range" range :min="config.rangeMin" :max="config.rangeMax">
    </el-slider>
    </hite-col>
  </hite-row>
</template>

<script>
import service from "@/api/display/indicator.js";
export default {
  name: "TopoIndicatorConfig",
  components: {
  },
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    value: {},
    meta: {
      type:String,
      required: true
    }
  },
  data() {
    return {
      currentValue: this.value,
      data: [],
    };
  },
  watch: {
    meta:{
      handler(v){
        this.data.splice(0, this.data.length);
        if(v != ""){
          service.list(v, "1").then( res => {
            if(res.status == 200){
              this.data = res.data;
            }else{
              this.$error("读取失败", res);
            }
          }).catch( err => {
            this.$error("读取失败", err);
          })
        }
      },
      immediate: true
    },
    value: {
      handler(val) {
        this.currentValue = val;
      },
      deep: true
    },
    currentValue: {
      handler(val) {
        this.$emit("change", val);
      },
      deep: true
    },
  },
  computed: {
    options(){
      let res = [];
      for(let item of this.data){
        res.push({value: item.name, label: item.label})
      }
      return res;
    },
    config(){
      if(this.currentValue != null && this.currentValue.name != null && this.currentValue.name != ""){
        if(this.data != null){
          for(let item of this.data){
            if(item.name == this.currentValue.name){
              return item;
            }
          }
        }
      }
      return null;
    }
  },
  methods: {
  },
};
</script>
