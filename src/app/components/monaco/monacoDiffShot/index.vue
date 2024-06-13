<template>
  <div class="monaco-diff-shot" ref="compareMonacoDiff">
    <MonacoDiff
      ref="monacoDiff"
      :originalText="sourceContent"
      :modifiedText="targetContent"
      @onDidUpdateDiff="onDidUpdateDiff"
      @onDidChangeMarkers="onDidChangeMarkers"
    >
      <template slot="header">
        <MonacoDiffHeader :leftText="sourceTitle" :rightText="targetTitle" />
      </template>
    </MonacoDiff>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.monaco-diff-shot {
  position: fixed;
  left: 0;
  top: 1000vh;
  width: 1600px;
  ::v-deep {
    .monaco-diff-container {
      display: block;
    }
  }
}
</style>
