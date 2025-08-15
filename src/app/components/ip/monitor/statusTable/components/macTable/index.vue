<template>
  <div class="mac-table">
    <div class="recent-status">
      <div class="title">
        MAC<span class="mac">{{ currentMac }}</span>
      </div>
    </div>
    <div class="table-container">
      <hite-static-table ref="table" :value="list" :config="tableConfig">
      </hite-static-table>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.recent-status {
  display: flex;
  justify-content: space-between;
  padding: 7px 16px;
  border: 1px solid var(--header-row-class-name-border-color);
  border-bottom: none;
  .title {
    font-weight: 600;
    font-size: 14px;
    color: var(--basic-font-color);
    .mac {
      font-weight: 400;
    }
  }
}
</style>
