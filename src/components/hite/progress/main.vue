<template>
  <el-progress
    :type="type"
    :percentage="percentage"
    :status="status"
    :strokeWidth="strokeWidth"
    :strokeLinecap="strokeLinecap"
    :textInside="textInside"
    :width="width"
    :showText="showText"
    :color="color"
    :defineBackColor="defineBackColor"
    :textColor="textColor"
    :format="format"
    :class="['hite-progress', { 'no-animation': !showAnimation }]"
  >
    <template v-slot:reference>
      <slot name="reference"></slot>
    </template>
    <template v-slot:default>
      <slot></slot>
    </template>
  </el-progress>
</template>

<script>
  export default {
    name: 'HiteProgress',
    props: {
      type: {
        type: String,
        default: 'line',
        validator: val => ['line', 'circle', 'dashboard'].indexOf(val) > -1
      },
      percentage: {
        type: Number,
        default: 0,
        required: true,
        validator: val => val >= 0 && val <= 100
      },
      status: {
        type: String,
        validator: val => ['success', 'exception', 'warning'].indexOf(val) > -1
      },
      strokeWidth: {
        type: Number,
        default: 6
      },
      strokeLinecap: {
        type: String,
        default: 'round'
      },
      textInside: {
        type: Boolean,
        default: false
      },
      width: {
        type: Number,
        default: 126
      },
      showText: {
        type: Boolean,
        default: true
      },
      color: {
        type: [String, Array, Function],
        default: ''
      },
      defineBackColor: {
        type: [String, Array, Function],
        default: '#ebeef5'
      },
      textColor: {
        type: [String, Array, Function],
        default: '#606266'
      },
      showAnimation: {
        type: Boolean,
        default: true
      },
      format: Function
    }

  };
</script>