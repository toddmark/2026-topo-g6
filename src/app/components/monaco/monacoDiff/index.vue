<template>
  <div class="monaco-diff-container">
    <slot name="header"></slot>
    <div class="monaco-diff" ref="monacoDiffDom"></div>
    <div class="monaco-diif-lines-info">
      <div class="lines-count same">
        <span>相同的行：</span>{{ linesInfo.sameLines }}
      </div>
      <div class="lines-count modified">
        <span>修改的行：</span>{{ linesInfo.modifiedLines }}
      </div>
      <div class="lines-count added">
        <span>增加的行：</span>{{ linesInfo.addedLines }}
      </div>
      <div class="lines-count removed">
        <span>删除的行：</span>{{ linesInfo.removedLines }}
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>
<style lang="scss" scoped>
.monaco-diff-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.monaco-diff {
  flex: 1;
}

.monaco-diif-lines-info {
  display: flex;
  padding: 4px 4px 0;
  background: var(--basic-bg-color);
  justify-content: space-between;
  .lines-count {
    line-height: 22px;
    color: var(--basic-font-color);
    &.modified {
      color: rgb(45, 158, 237);
    }
    &.added {
      color: #339f28;
    }
    &.removed {
      color: #f84040;
    }
  }
}

::v-deep {
  .monaco-diff-editor {
    border-left: 1px solid var(--basic-border-color);
    border-top: 1px solid var(--basic-border-color);
    border-bottom: 1px solid var(--basic-border-color);
    .diffOverview .diffViewport {
      display: none;
    }
  }
  .monaco-diff-editor.side-by-side .editor.modified {
    box-shadow: -4px 0px 6px 0px rgba(0, 0, 0, 0.04);
    border-left: 1px solid var(--basic-border-color);
  }
}
</style>
