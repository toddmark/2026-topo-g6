<template>
  <el-form ref="control_view" :label-width="labelWidth">
    <el-form-item :label="element.label">
      <el-input-number v-model="value" :max="element.parameters.max" :min="element.parameters.min" :step="element.parameters.step" :precision="element.parameters.precision" :controls-position="element.parameters.controlsPosition" 
        :disabled="localReadonly" @click.native="onSelect(element)"> </el-input-number>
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
      //这个value只代表drag中的值，config.js里的defaultValue才要和view里对应，view里的value才有限制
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