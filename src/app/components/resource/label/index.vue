<template>
  <span v-if="!isNodeDeleted">
    <a
      @click="toDetail"
      style="color:#18AFFF"
      v-if="!isUseInDialog"
    >
      {{ label }}
    </a>
    <span style="color: var(--basic-font-color);" v-else>{{ label }}</span>
  </span>
  <span style="color: var(--basic-font-color);" v-else>已删除</span>
</template>
<script src="./index.js">
</script>
