<template>
  <el-input
    v-model="inputValue"
    :size="size"
    :resize="resize"
    :form="form"
    :disabled="disabled"
    :readonly="readonly"
    :type="type"
    :autosize="autosize"
    :maxlength="maxlength"
    :autocomplete="autocomplete"
    :validateEvent="validateEvent"
    :suffixIcon="suffixIcon"
    :prefixIcon="prefixIcon"
    :label="label"
    :clearable="clearable"
    :showPassword="showPassword"
    :showWordLimit="showWordLimit"
    :tabindex="tabindex"
    v-on="$listeners"
    v-bind="$attrs"
    ref="elInput"
  >
    <template v-slot:prepend>
      <slot name="prepend"></slot>
    </template>
    <template v-slot:prefix>
      <slot name="prefix"></slot>
    </template>
    <template v-slot:suffix>
      <slot name="suffix"></slot>
    </template>
    <template v-slot:append>
      <slot name="append"></slot>
    </template>
  </el-input>
</template>

<script>
  export default {
    name: 'HiteInput',
    inheritAttrs: false,
    props: {
      value: [String, Number],
      size: String,
      resize: {
        type: String,
        default: 'none'
      },
      form: String,
      disabled: Boolean,
      readonly: Boolean,
      type: {
        type: String,
        default: 'text'
      },
      autosize: {
        type: [Boolean, Object],
        default: false
      },
      autocomplete: {
        type: String,
        default: 'off'
      },
      /** @Deprecated in next major version */
      autoComplete: {
        type: String,
      },
      validateEvent: {
        type: Boolean,
        default: true
      },
      suffixIcon: String,
      prefixIcon: String,
      label: String,
      clearable: {
        type: Boolean,
        default: false
      },
      showPassword: {
        type: Boolean,
        default: false
      },
      showWordLimit: {
        type: Boolean,
        default: false
      },
      maxlength:{
        type: [String, Number],
        default() {
          if(this.type == 'textarea') {
            return 255
          } else {
            return 255
          }
        }
      },
      tabindex: String
    },
    computed: {
      inputValue: {
        get() {
          return this.value
        },
        set(value) {
          this.$emit('input', value);
        }
      }
    },
    methods: {
      focus() {
        this.$refs.elInput.focus()
      }
    }
  };
</script>