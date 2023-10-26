<template>
  <el-card
    :header="header"
    :bodyStyle="bodyStyle"
    :shadow="shadow"
    :class="['hite-card', {'hasHeader': $slots.header != null}]"
  >
    <template v-slot:header>
      <slot name="header"></slot>
    </template>
    <template v-slot:default>
      <slot></slot>
    </template>
  </el-card>
</template>

<script>
  export default {
    name: 'HiteCard',
    props: {
      header: {},
      bodyStyle: {},
      shadow: {
        type: String
      }
    },
    methods: {
    }
  };
</script>