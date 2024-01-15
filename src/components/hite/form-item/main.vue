<template>
  <el-form-item
    ref="elFormItem"
    :label="label"
    :labelWidth="labelWidth"
    :prop="prop"
    :required="required"
    :rules="rules"
    :error="error"
    :validateStatus="validateStatus"
    :for="myFor"
    :showMessage="showMessage"
    :size="size"
    :inline-message="inlineMessage"
    :status-icon="true"
    :style="iStyle || 'padding-right: 40px'"
  >
    <template v-slot:default>
      <slot></slot>
    </template>
    <template v-slot:label>
      <slot name="label"></slot>
    </template>
    <template v-slot:error="{ error }">
      <i
        style="
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          right: -40px;
          width: 32px;
          height: 32px;
          color: red;
        "
        class="iconfont"
        :title="error"
        >&#xe681;</i
      >
    </template>
  </el-form-item>
</template>

<script>
export default {
  name: "HiteFormItem",
  props: {
    label: String,
    labelWidth: String,
    prop: String,
    required: {
      type: Boolean,
      default: undefined,
    },
    rules: [Object, Array],
    error: String,
    validateStatus: String,
    for: String,
    inlineMessage: {
      type: [String, Boolean],
      default: "",
    },
    showMessage: {
      type: Boolean,
      default: true,
    },
    size: String,
    iStyle: String,
  },
  computed: {
    myFor() {
      return this.for;
    },
  },
};
</script>
