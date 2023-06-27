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
    formClass: {},
  },
  data() {
    return {
      currentValue: null,
      options: null
    };
  },
  created() {
    let formClass = this.$store.getters.resourceMeta[this.formClass];
    if (formClass != null && formClass.properties != null) {
      // formClass是表名，formClass.properties是表中属性名
      //this.type固定穿过来string
      let ops = [];
      let type = null;
      //只支持传string或者object；"string"或者{"integer":"xxx(不管value是什么)","string":"xxx"}
      if(typeof this.type == "string"){
        type = {};
        type[this.type] = this.type;
      }else{
        type = this.type;
      }
      //formClass.properties是对象，k是cmdb_meta_property表中的name
      for (let k of Object.keys(formClass.properties)) {
        let property = formClass.properties[k];
        //property是cmdb_meta_property对应的每一行对象
        //判断传过来的propertyType是否与dataType对应
        if(type[property.dataType] != null){
          ops.push({ value: k, label: formClass.properties[k].label, property: formClass.properties[k]});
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
