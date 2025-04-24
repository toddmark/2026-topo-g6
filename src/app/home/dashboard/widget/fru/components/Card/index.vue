<template>
  <div class="fru-card">
    <div class="fru-icon">
      <hite-img :code="data.fruFileCode" style="width: 100%; height: 100%" />
    </div>
    <div class="fru-info">
      <div class="fru-info-item">
        <hite-tooltip
          effect="dark"
          :content="'标识：' + data.fruTypeName"
          placement="top-start"
        >
          <span class="info-text">{{ "标识：" + data.fruTypeName }}</span>
        </hite-tooltip>
      </div>
      <div
        class="fru-info-item"
        v-for="(attrItem, attrIndex) in fruAttributeList"
        :key="attrIndex"
      >
        <hite-tooltip
          effect="dark"
          :content="attrItem.key + '：' + attrItem.value"
          placement="top-start"
        >
          <span class="info-text">{{
            attrItem.key + "：" + attrItem.value
          }}</span>
        </hite-tooltip>
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.fru-card {
  overflow-x: hidden;
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
  height: 118px;
  overflow: hidden;
  padding: 8px 16px;
  border-radius: 4px;
  border: 1px solid var(--basic-border-color);
  .fru-icon {
    width: 64px;
    height: 64px;
    margin-top: 18px;
  }
  .fru-info {
    flex: 1;
    padding-left: 16px;
    overflow: hidden;
    .fru-info-item {
      height: 22px;
      color: var(--basic-font-color);
      > span {
        display: inline-block;
        line-height: 22px;
        font-size: 14px;
        font-weight: 500;
        width: 100%;
      }
      .info-text {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      &:nth-child(n + 2) {
        margin-top: 4px;
      }
    }
  }
  &:nth-child(n + 2) {
    margin-left: 1px;
  }
}
</style>
