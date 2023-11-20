<template>
  <hite-form ref="control_view" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label">
      <div style="height: 160px; width: 100%;background: rgb(49, 53, 65);">
        <div style="height: 100%; width: 100%;text-align:center;">表格</div>
      </div>
    </hite-form-item>
  </hite-form>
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