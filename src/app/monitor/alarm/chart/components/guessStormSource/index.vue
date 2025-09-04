<template>
  <div
    class="guess-storm-source"
    :class="{ 'guess-storm-source-show': ifShow }"
    :style="`transition-duration: ${duration}ms;`"
  >
    <div class="lighting-image" @click="handleImageClick">
      <img src="@static/images/topo/lighting.svg" />
    </div>
    <div class="main">
      <div class="title">经分析网络风暴疑似来源:</div>
      <div
        class="content"
        ref="content"
        :style="`transition-duration: ${duration}ms;`"
      >
        <div v-if="high" class="row row-high">
          <div class="prefix-flag"></div>
          <hite-tooltip
            effect="dark"
            :content="`高预估：${high}`"
            placement="bottom-start"
          >
            <div class="text">高预估：{{ high }}</div></hite-tooltip
          >
        </div>
        <div v-if="mid" class="row row-mid">
          <div class="prefix-flag"></div>
          <hite-tooltip
            effect="dark"
            :content="`中预估：${mid}`"
            placement="bottom-start"
          >
            <div class="text">中预估：{{ mid }}</div></hite-tooltip
          >
        </div>
        <div v-if="low" class="row row-low">
          <div class="prefix-flag"></div>
          <hite-tooltip
            effect="dark"
            :content="`低预估：${low}`"
            placement="bottom-start"
          >
            <div class="text">低预估：{{ low }}</div></hite-tooltip
          >
        </div>
      </div>
    </div>
    <i class="el-icon-close" @click="handleClose"></i>
  </div>
</template>

<script src="./index.js"></script>
<style lang="scss" scoped>
.guess-storm-source {
  position: fixed;
  right: 0;
  top: 166px;
  z-index: 1003;
  font-size: 14px;
  color: var(--basic-font-color);
  background: var(--basic-bg-color);
  display: flex;
  align-items: flex-start;
  padding: 10px;
  padding-right: 25px;
  border-top-left-radius: 6px;
  border-bottom-left-radius: 6px;
  transform: translateX(calc(100% - 68px));
  transition: transform 0ms;
  box-shadow: 0px 0px 10px 0px rgba(0, 0, 0, 0.2);
  border: 1px solid var(--basic-border-color);
  max-width: 678px;
  min-width: 300px;
  overflow: hidden;
  &.guess-storm-source-show {
    transform: translateX(0);
    div.content {
      max-height: 446px;
    }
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
      line-height: 22px;
    }
    .content {
      transition: max-height 0ms;
      max-height: 26px;
      overflow: auto;
      .row {
        display: flex;
        align-items: flex-start;
        margin-top: 4px;
        &:first-child {
          margin-top: 0;
        }
        .prefix-flag {
          width: 12px;
          height: 12px;
          border-radius: 6px;
          margin-left: 2px;
          margin-top: 5px;
        }
        .text {
          margin-left: 6px;
          flex: 1;
          word-break: break-all;
          text-align: justify;
          line-height: 22px;
        }
      }
      .row-high {
        .prefix-flag {
          background: #f84040;
        }
      }
      .row-mid {
        .prefix-flag {
          background: #ffa439;
        }
      }
      .row-low {
        .prefix-flag {
          background: #5cbbff;
        }
      }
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
