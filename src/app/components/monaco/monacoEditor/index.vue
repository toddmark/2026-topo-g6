<template>
  <div class="monaco-editor-container">
    <slot name="header"></slot>
    <div class="monaco-editor" ref="monacoEditor"></div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.monaco-editor-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.monaco-editor {
  flex: 1;
}
</style>
