<template>
  <el-form ref="control_view"  :label-width="labelWidth" :labelPosition="labelPosition">
    <el-form-item :label="label">
      <dashboard :dashboardName="element.parameters.dashboardName" :params="params"></dashboard>
    </el-form-item>
  </el-form>
</template>

<script>
import mixins from "../mixins.js";
import dragMixins from "../dragMixins.js";
import dashboard from '@/app/components/dashboard/index.vue'

export default {
  mixins: [mixins, dragMixins],
  components: {
    dashboard
  },
  props: {
    element: {
      required: false,
    },
    form:{
    },
  },
  data() {
    return {
      params:{}
    };
  },
  created() {
  },
  methods: {
  },
  computed: {
  },
};
</script>