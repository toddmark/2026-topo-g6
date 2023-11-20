<template>
  <hite-form ref="control_view" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label">
      <el-input-number v-model="value" :max="element.parameters.max" :min="element.parameters.min" :step="element.parameters.step" :precision="element.parameters.precision" :controls-position="element.parameters.controlsPosition" 
        :disabled="localReadonly" @click.native="onSelect(element)"> </el-input-number>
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
      value: 0,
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