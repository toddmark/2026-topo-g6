<template>
  <el-tooltip
    :openDelay="openDelay"
    :disabled="disabled"
    :manual="manual"
    :effect="effect"
    :arrowOffset="arrowOffset"
    :popperClass="popperClass"
    :content="content"
    :transition="transition"
    :enterable="enterable"
    :hideAfter="hideAfter"
    :tabindex="tabindex"
    :placement="placement"
    :offset="offset"
    :value="value"
    :visibleArrow="visibleArrow"
    :popperOptions="popperOptions"
  >
    <template v-slot:default>
      <slot></slot>
    </template>
    <template v-slot:content>
      <slot name="content"></slot>
    </template>
  </el-tooltip>
</template>

<script>
  export default {
    name: 'HiteTooltip',
    props: {
      openDelay: {
        type: Number,
        default: 500
      },
      disabled: Boolean,
      manual: Boolean,
      effect: {
        type: String,
        default: 'dark'
      },
      arrowOffset: {
        type: Number,
        default: 0
      },
      popperClass: String,
      content: String,
      transition: {
        type: String,
        default: 'el-fade-in-linear'
      },
      enterable: {
        type: Boolean,
        default: true
      },
      hideAfter: {
        type: Number,
        default: 0
      },
      tabindex: {
        type: Number,
        default: 0
      },
      placement: {
        type: String,
        default: 'bottom'
      },
      offset: {
        default: 0
      },
      value: Boolean,
      visibleArrow: Boolean,
      popperOptions: {
        type: Object
      }
    },
  };
</script>
