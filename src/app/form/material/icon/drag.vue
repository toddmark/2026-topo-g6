<template>
  <el-form ref="control_view" :label-width="labelWidth">
    <el-form-item :label="element.label">
      <hite-icon @finish="uploadFinish" :category="element.parameters.category"></hite-icon>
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
    };
  },
  created() {
  },
  methods: {
    uploadFinish() {

    }
  },
  computed: {
  },
};
</script>