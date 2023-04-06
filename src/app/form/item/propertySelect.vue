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
    let formClass = this.$store.getters.resourceInfo[this.formClass];
    if (formClass != null && formClass.properties != null) {
      let ops = [];
      let type = null;
      if(typeof this.type == "string"){
        type = {};
        type[this.type] = this.type;
      }else{
        type = this.type;
      }
      for (let k of Object.keys(formClass.properties)) {
        let property = formClass.properties[k];
        if(type[property.dataType] != null){
          ops.push({ value: k, label: formClass.properties[k].label });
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
    currentValue: {
      handler(val) {
        let property = null;
        if (val != null && val != "") {
          for (let o of this.options) {
            if (o.value == val) {
              property = o;
              break
            }
          }
        }
        this.$emit("change", val, property);
      },
    }
  },
  components: {},
  methods: {},
  computed: {}
};
</script>
