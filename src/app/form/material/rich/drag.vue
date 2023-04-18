<template>
  <el-form ref="control_view" :label-width="labelWidth">
    <el-form-item :label="element.label">
      <tinymce :height="300" v-model="value" :disabled="localReadonly"
      @click.native="onSelect(element)"/>
      <!-- @input="getRichContent" -->
    </el-form-item>
  </el-form>
</template>

<script>
import mixins from "../mixins.js";
import dragMixins from "../dragMixins.js";
import Tinymce from '@/components/element-admin/Tinymce'

export default {
  mixins: [mixins, dragMixins],
  components: {Tinymce},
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
      value: "请输入"
    };
  },
  created() {
  },
  watch: {
  },
  methods: {
    // getRichContent(val){
    //   this.richContent = val
    // }
  },
  computed: {
  },
};
</script>