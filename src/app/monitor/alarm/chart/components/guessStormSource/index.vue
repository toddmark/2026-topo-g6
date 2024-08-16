<template>
  <div
    class="guess-storm-source"
    :class="{ 'guess-storm-source-show': ifShow }"
  >
    <div class="lighting-image" @click="handleImageClick">
      <img src="/static/images/topo/lighting.svg" />
    </div>
    <div class="main">
      <div class="title">经分析网络风暴疑似来源:</div>
      <hite-tooltip effect="dark" :content="result" placement="bottom-start">
        <div class="content">
          {{ result }}
        </div></hite-tooltip
      >
    </div>
    <i class="el-icon-close" @click="handleClose"></i>
  </div>
</template>

<script src="./index.js"></script>
<style lang="scss" scoped>
.guess-storm-source {
  position: absolute;
  right: 0;
  top: 40px;
  font-size: 14px;
  color: var(--basic-font-color);
  background: var(--basic-bg-color);
  display: flex;
  padding: 10px;
  padding-right: 25px;
  border-top-left-radius: 6px;
  border-bottom-left-radius: 6px;
  transform: translateX(calc(100% - 68px));
  transition: transform 500ms;
  box-shadow: 0px 0px 10px 0px rgba(0, 0, 0, 0.2);
  border: 1px solid var(--basic-border-color);
  &.guess-storm-source-show {
    transform: translateX(0);
  }
  .lighting-image {
    font-size: 0;
    cursor: pointer;
    width: 48px;
    height: 48px;
  }
  .main {
    margin-left: 10px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    .title {
      font-weight: 600;
    }
    .content {
      margin-top: 10px;
      max-width: 400px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
  .el-icon-close {
    position: absolute;
    right: 5px;
    top: 10px;
    font-size: 16px;
    cursor: pointer;
  }
}
</style>
