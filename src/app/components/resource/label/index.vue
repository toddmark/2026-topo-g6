<template>
  <span>
    <template v-if="!isNodeDeleted">
      <a
        @click="toDetail"
        style="color:#18AFFF"
        v-if="!isUseInDialog"
        >
        {{ label}}
      </a>
      <span style="color: var(--basic-font-color);" v-else>{{ label }}</span>
    </template>
    <span style="color: var(--basic-font-color);" v-else>已删除</span>
  </span>
</template>
<script src="./index.js">
</script>