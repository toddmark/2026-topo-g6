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
    formClass: {}
  },
  data() {
    return {
      currentValue: null,
      options: null,
    };
  },
  created() {
    let formClass = this.$store.getters.resourceInfo[this.formClass];
    if(formClass != null && formClass.properties != null){
      let ops = [];
      for(let k of Object.keys(formClass.properties)){
        ops.push({value: k, label: formClass.properties[k].label});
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
        this.$emit("change", val);
      },
    }
  },
  components: {},
  methods: {},
  computed: {}
};
</script>
