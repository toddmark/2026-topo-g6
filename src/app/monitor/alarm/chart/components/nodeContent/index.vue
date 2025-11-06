<template>
  <ul class="node-content" v-show="list.length">
    <li
      v-for="item in list"
      :key="item.label + item.index"
      class="node-content-item"
    >
      <div class="content-label">{{ item.label }}：</div>
      <div class="content-value-wrapper">
        <template v-if="item.prop === 'cpu' && __isNotEmpty(item.value)">
          <hite-progress
            :stroke-width="22"
            :percentage="Number(item.value)"
            :showAnimation="false"
            color="#F84040"
          ></hite-progress>
        </template>
        <template v-else-if="item.prop === 'connector'">
          <span :class="getConnectorColor(item.value)">{{
            item.value ? "连通" : "断开"
          }}</span>
        </template>
        <div
          v-else-if="unResponseCols.includes(item.prop)"
          class="content-value"
        >
          <hite-placeholder
            v-if="__isNotEmpty(item.value)"
            :value="item.value"
          />
          <span v-else class="offline-color">未响应</span>
        </div>
        <div v-else class="content-value">
          <hite-placeholder :value="item.value" />
        </div>
      </div>
    </li>
  </ul>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.node-content {
  background: var(--basic-bg-color);
  box-shadow: 0px 0px 16px 0px rgba(0, 0, 0, 0.16);
  border-radius: 4px;
  border: 1px solid var(--basic-border-color);
  width: 300px;
  color: var(--basic-font-color);
  font-size: 14px;
  margin: 0;
  padding: 12px;
}

.node-content-item {
  display: flex;
  align-items: center;
  line-height: 22px;
  margin-top: 8px;
  &:first-child {
    margin-top: 0;
  }
}

.content-label {
  display: inline-block;
  width: 86px;
  text-align: right;
  font-weight: 600;
}

.content-value-wrapper {
  flex: 1;
  overflow: hidden;
  .content-value {
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
