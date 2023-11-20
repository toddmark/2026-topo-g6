<template>
  <hite-form ref="control_view" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label">
      <el-date-picker
        v-if="element.parameters.type == 'dateTime'"
        v-model="value"
        value-format="yyyy-MM-dd HH:mm:ss"
        type="datetime"
        :disabled="localReadonly"
        @click.native="onSelect(element)"
      >
      </el-date-picker>
      <el-date-picker
        v-else
        v-model="value"
        value-format="yyyy-MM-dd"
        type="date"
        :disabled="localReadonly"
        @click.native="onSelect(element)"
      >
      </el-date-picker>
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