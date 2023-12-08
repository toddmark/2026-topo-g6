<template>
  <div>
    <el-link :type="type" :underline="underline" :disabled="disabled" :href="href" :icon="icon" @click="handleClick"
    style="position: absolute; z-index: 1; top: 50%; transform: translateY(-50%); color:#18AFFF" :style="border?{'margin-left':'12px'}:{}">
      <template v-slot:icon>
        <slot name="icon"></slot>
      </template>
      <template v-slot:default>
        <slot></slot>
      </template>
    </el-link>
    <el-input v-if="border" :readonly="true"></el-input>
  </div>
</template>

<script>
  export default {
    name: 'HiteLink',
    props: {
      type: {
        type: String,
        default: 'primary'
      },
      underline: {
        type: Boolean,
        default: false
      },
      border: {
        type: Boolean,
        default: false
      },
      disabled: Boolean,
      href: String,
      icon: String
    },
    methods: {
      handleClick(evt) {
        this.$emit('click', evt);
      }
    }
  };
</script>