<template>
  <industrial-screen-base-panel :title="config.title" :tabs="[config.leftIndicator.label,config.rightIndicator.label]" :tab-change-seconds="config.tabChangeSeconds" @applyTabChange="onApplyTabChange" ref="basePanel">
    <div class="data-title">
      <span class="data-left-title">{{config.leftIndicator.label}}</span>
      <span class="data-right-title">{{config.rightIndicator.label}}</span>
    </div>
    <div class="data-chart" ref="dataChart">
    </div>
  </industrial-screen-base-panel>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
  .data-title{
    width: 173px;
    height: 20px;
    margin: 19px 0 0 203px;
    display: flex;
    flex-direction: row;
    justify-content: space-between;

    .data-left-title{
      width: 34px;
      height: 20px;
      overflow-wrap: break-word;
      color: rgba(69, 249, 250, 1);
      font-size: 16px;
      font-weight: normal;
      text-align: left;
      white-space: nowrap;
      line-height: 20px;
    }

    .data-right-title{
      width: 32px;
      height: 20px;
      overflow-wrap: break-word;
      color: rgba(76, 254, 179, 1);
      font-size: 16px;
      font-weight: normal;
      text-align: left;
      white-space: nowrap;
      line-height: 20px;
    }
  }

  .data-chart{
    width: 100%;
    height: 100%;

    ::v-deep {
      .echart-tooltip {
        background-color: rgba(7, 11, 19, 0.8) !important;
        border-radius: 8px 8px 8px 8px !important;
        color: #FFFFFF !important;
        border: 0 !important;
        white-space: break-spaces !important;
        font-size: 12px !important;
      }
    }
  }

</style>
