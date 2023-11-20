<template>
  <hite-form ref="control_view" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label">
      <el-input v-if="element.parameters.inputType == 'textarea'" v-model="value" type="textarea" :autosize="autosize" @click.native="onSelect(element)">
      </el-input>
      <el-input v-else-if="element.parameters.inputType == 'password'" v-model="value" @click.native="onSelect(element)"
        :disabled="localReadonly" show-password></el-input>
      <el-input v-else v-model="value" @click.native="onSelect(element)"></el-input>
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
  watch: {
  },
  methods: {
  },
  computed: {
  },
};
</script>