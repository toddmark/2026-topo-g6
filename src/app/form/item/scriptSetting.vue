<template>
    <el-collapse v-model="activeNames" @change="handleChange" accordion>
  </el-collapse>
</template>

<script>

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    element: {},
  },
  data() {
    return {
      currentValue: null,
      activeNames: []
    };
  },
  created() {
  },
  watch: {
  },
  components: {},
  methods: {
  },
  computed: {
  }
};
</script>
