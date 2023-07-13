<template>
  <hite-select v-if="options != null" v-model="currentValue" :options="options"></hite-select>
</template>

<script>

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    type: {
      require: true
    },
    metaTemplate: {},
    metaClass: {},
  },
  data() {
    return {
      currentValue: null,
      options: null
    };
  },
  created() {
    let metaClass = null
    if(this.metaTemplate == "component"){
      metaClass = this.$store.getters.componentMeta[this.metaClass];
    }else{
      metaClass = this.$store.getters.resourceMeta[this.metaClass];
    }
    if (metaClass != null && metaClass.properties != null) {
      let ops = [];
      let type = null;
      //只支持传string或者object；"string"或者{"integer":"xxx(不管value是什么)","string":"xxx"}
      if(typeof this.type == "string"){
        type = {};
        type[this.type] = this.type;
      }else{
        type = this.type;
      }
      for (let k of Object.keys(metaClass.properties)) {
        let property = metaClass.properties[k];
        //property是cmdb_meta_property对应的每一行对象
        //判断传过来的propertyType是否与dataType对应
        if(type[property.dataType] != null){
          ops.push({ value: k, label: metaClass.properties[k].label, property: metaClass.properties[k]});
          //如meta-class：类型
        }
      }
      this.options = ops;
    }
  },
  watch: {
    value: {
      handler(val) {
        this.currentValue = val;
      },
      immediate: true
    },
    // 每次选中的属性变化时，传回去val和property：{meta-class：类型}
    currentValue: {
      handler(val) {
        let option = null;
        //当val为空时，option.property也是null，传到setting无意义
        //val只有在新建组件时才可能为空
        if (val != null && val != "" && val != undefined) {
          for (let o of this.options) {
            if (o.value == val) {
              option = o;
              break
            }
          }         
        }
        if(option != undefined && option.property != undefined)
          this.$emit("change", val, option.property);
        //this.$emit("change", val, property);
        // else
        //   this.$emit("change", val, null);
      },
    }
  },
  components: {},
  methods: {},
  computed: {}
};
</script>
