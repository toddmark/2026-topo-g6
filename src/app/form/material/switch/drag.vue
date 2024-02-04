<template>
  <hite-form ref="control_view" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label">
      <hite-switch v-if="element.parameters.type == 'switch'" v-model="value" :disabled="localReadonly" @click.native="onSelect(element)">
      </hite-switch>
      <el-checkbox v-else v-model="value" :disabled="localReadonly" @click.native="onSelect(element)"></el-checkbox>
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
      value: true,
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