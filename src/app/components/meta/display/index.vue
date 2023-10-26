<template>
  <el-input v-model="label"></el-input>
</template>
<script>
export default {
  props: {
    template: {
    },
    meta: {
    }
  },
  data() {
    return {
      label: ""
    };
  },
  created() {
  },
  watch: {
    meta: {
      handler(v) {
        let label = "";
        if (v == null || v == '') {
          label = "";
        } else {
          let type = this.__getMetaClass(v, this.template);
          if (type != null) {
            label = type.label;
          } else {
            label = v;
          }
        }
        this.label = label;
      },
      immediate: true
    },
  }
}
</script>