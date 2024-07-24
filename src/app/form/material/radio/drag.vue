<template>
  <hite-form ref="control_view" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label">
      <hite-radio-group
        v-if="element.parameters.dataType == 'ENUM'"
        :type="element.parameters.type"
        v-model="value"
        :enum="element.parameters.enum"
        @click.native="onSelect(element)"
        :disabled="localReadonly"
      ></hite-radio-group>
      <!-- string或者number类型 -->
      <hite-radio-group
        v-else
        :type="element.parameters.type"
        v-model="value"
        :options="element.parameters.options"
        @click.native="onSelect(element)"
        :disabled="localReadonly"
      ></hite-radio-group>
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
    form: {},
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
  created() {},
  watch: {},
  methods: {},
  computed: {},
};
</script>