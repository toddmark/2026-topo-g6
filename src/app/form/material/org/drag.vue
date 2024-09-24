<template>
  <hite-form ref="control_view" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label">
      <hite-organization v-model="value" clearable></hite-organization>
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