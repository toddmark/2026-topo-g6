<template>
  <el-popover
    :trigger="trigger"
    :openDelay="openDelay"
    :closeDelay="closeDelay"
    :title="title"
    :disabled="disabled"
    :content="content"
    :reference="reference"
    :popperClass="popperClass"
    :width="width"
    :visibleArrow="visibleArrow"
    :arrowOffset="arrowOffset"
    :transition="transition"
    :tabindex="tabindex"
    :placement="placement"
    :value="value"
    :offset="offset"
    :popperOptions="popperOptions"
  >
    <template v-slot:reference>
      <slot name="reference"></slot>
    </template>
    <template v-slot:default>
      <slot></slot>
    </template>
  </el-popover>
</template>

<script>
  export default {
    name: 'HitePopover',
    props: {
      trigger: {
        type: String,
        default: 'click',
        validator: value => ['click', 'focus', 'hover', 'manual'].indexOf(value) > -1
      },
      openDelay: {
        type: Number,
        default: 0
      },
      closeDelay: {
        type: Number,
        default: 200
      },
      title: String,
      disabled: Boolean,
      content: String,
      reference: {},
      popperClass: String,
      width: {},
      visibleArrow: {
        default: true
      },
      arrowOffset: {
        type: Number,
        default: 0
      },
      transition: {
        type: String,
        default: 'fade-in-linear'
      },
      tabindex: {
        type: Number,
        default: 0
      },

      placement: {
        type: String,
        default: 'bottom'
      },
      value: Boolean,
      offset: {
        default: 0
      },
      popperOptions: {
        type: Object,
        default() {
          return {
            gpuAcceleration: false
          };
        }
      }
    }

  };
</script>