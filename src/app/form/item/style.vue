<template>
  <el-input v-model="currentValue" type="textarea"></el-input>
</template>

<script>

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {}
  },
  data() {
    return {
      currentValue: ""
    };
  },
  created() {
  },
  watch: {
    value:{
      handler(val){
        if(val == null){
          this.currentValue = "{}";
        }else{
          this.currentValue = JSON.stringify(val);
        }
      },
      immediate: true
    },
    currentValue: {
      handler(val){
        this.$emit("change", JSON.parse(val));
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
