<template>
  <el-form ref="control_view" :label-width="labelWidth">
    <el-form-item :label="element.label">
      <dashboard-setting :dashboardName="element.parameters.dashboardName" :formConfig="element.parameters.formConfig"></dashboard-setting>
    </el-form-item>
  </el-form>
</template>

<script>
import mixins from "../mixins.js";
import dragMixins from "../dragMixins.js";
import DashboardSetting from '@/app/components/dashboardSetting/index.vue'

export default {
  mixins: [mixins, dragMixins],
  components: {
    DashboardSetting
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