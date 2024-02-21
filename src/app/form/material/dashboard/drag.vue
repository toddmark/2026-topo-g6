<template>
  <hite-form ref="control_view"  :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label" iStyle="padding-right: 0">
      <dashboard :dashboardName="element.parameters.dashboardName" :params="params"></dashboard>
    </hite-form-item>
  </hite-form>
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