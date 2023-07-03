<template>
  <el-form ref="control_view" :label-width="labelWidth">
    <el-form-item :label="element.label">
      <el-input v-model="value" @click.native="onSelect(element)"></el-input>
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