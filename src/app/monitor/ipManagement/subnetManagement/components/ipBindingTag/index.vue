<template>
  <div class="tag" v-html="text"></div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.tag {
  display: inline-flex;
  justify-content: space-around;
  padding: 0 6px;
  border-radius: 2px;
  background: var(--ip-binding-tag-bg);
  border: 1px solid var(--ip-binding-tag-border-color);
  color: var(--ip-binding-tag-color);
  font-size: 14px;
  line-height: 22px;
  min-width: 54px;
}
</style>
