<template>
  <span>
    <template v-if="resourceStatus === EXIST">
      <a @click="toDetail" style="color: #18afff" v-if="!isUseInDialog">
        {{ label }}
      </a>
      <span style="color: var(--basic-font-color)" v-else>{{ label }}</span>
    </template>
    <span
      v-else-if="resourceStatus === DELETED"
      style="color: var(--basic-font-color)"
      >已删除</span
    >
  </span>
</template>
<script src="./index.js"></script>
