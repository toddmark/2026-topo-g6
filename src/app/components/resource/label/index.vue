<template>
  <a
    @click="toDetail"
    style="color:#18AFFF"
    v-if="!isNodeDeleted"
    >
    {{ label}}
  </a>
  <span style="color: var(--basic-font-color);" v-else>已删除</span>
</template>
<script src="./index.js">
</script>