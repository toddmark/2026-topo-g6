<template>
  <hite-copy-banner class="program-script" :text="script">
    <template slot="title">
      <hite-enum :value="type" enum="monitor_program_type" />
    </template>
    <div class="monaco-editor-wrapper">
      <MonacoEditor
        :text="script"
        :options="{
          tabSize: 2,
          readOnly: readonly,
          language: 'shell',
          minimap: { enabled: false },
        }"
        @did-change-model-content="onDidChangeModelContent"
      ></MonacoEditor>
    </div>
  </hite-copy-banner>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.monaco-editor-wrapper {
  height: 300px;
  border: 1px solid var(--basic-border-color);
}
</style>
