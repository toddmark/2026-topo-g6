<template>
  <el-form ref="control_view" :label-width="labelWidth">
    <el-form-item :label="element.label">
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
        <!--         default-time="00:00:00"
        :picker-options="disabledDate" -->
      </el-date-picker>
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