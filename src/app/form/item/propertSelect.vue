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
      options: null
    };
  },
  created() {
    this.currentValue = this.value;
  },
  watch: {
    value:{
      handler(val){
        this.currentValue = val;
      },
      immediate: true
    },
    currentValue: {
      handler(val){
        this.$emit("change", val);
      },
    }
  },
  components: {},
  methods: {
  },
  computed: {
  }
};
</script>
