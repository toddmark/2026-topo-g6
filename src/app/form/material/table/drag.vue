<template>
  <el-form ref="control_view" :label-width="labelWidth" :labelPosition="labelPosition">
    <el-form-item :label="label">
      <hite-static-table ref="table" :config="tableConfig" :value="page"></hite-static-table>
    </el-form-item>
  </el-form>
</template>

<script>
import mixins from "../mixins.js";
import dragMixins from "../dragMixins.js";

export default {
  mixins: [mixins, dragMixins],
  components: {},
  props: {
    element: {
      required: false,
    },
    form:{
    },
    readonly: {
      type: Boolean,
      required: false,
      default: false,
    },
  },
  data() {
    return {
      value: "",
      tableConfig: {},
      page: []
    };
  },
  created() {
  },
  watch: {
  },
  methods: {
  },
  computed: {
  },
};
</script>