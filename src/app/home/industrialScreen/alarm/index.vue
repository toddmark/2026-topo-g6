<template>
  <industrial-screen-base-panel :title="config.title" ref="basePanel">
    <div class="alarm-container">
      <div class="alarm-count-container">
        <div class="alarm-count-level-container" v-for="level in alarmLevels" :key="level.value">
          <div class="alarm-count-level-count"
               :style="{'background-image': 'url(/static/images/industrialScreen/alarm'+level.value+'bg.svg)'}">
            {{ alarmData["" + level.value] }}
          </div>
          <div class="alarm-count-level-label">{{ level.label }}</div>
        </div>
      </div>
      <div class="alarm-list-container">
        <el-carousel ref="carousel" v-if="isReady && playList.length" height="116px" direction="vertical"
                     :initial-index="startIndex"
                     :autoplay="true" :interval="config.dataChangeSeconds*1000" indicator-position="none" arrow="never"
                     :loop="true">
          <el-carousel-item v-for="item in playList" :key="item.id">
            <div class="alarm-item">
              <hite-lottie :options="jsonImages[item.alarmLevel-1]" class="alarm-item-bg" height="116px" width="454px"/>
              <span class="alarm-item-span1">{{ '告警名称：' + item.alarmLabel }}</span>
              <span class="alarm-item-span2">{{ '产生时间：' + dateStr(item.alarmTime) }}</span>
              <span class="alarm-item-span3">{{
                  '持续时间：' + __formatDuration(item.alarmTime, new Date().getTime())
                }}</span>
              <span class="alarm-item-span4">{{ '告警类型：' + alarmType(item.alarmType) }}</span>
              <span class="alarm-item-span5" v-if="item.indicatorLabel">{{ '指标名称：' + item.indicatorLabel }}</span>
            </div>
          </el-carousel-item>
        </el-carousel>
        <div v-else class="alarm-list-empty">当前无告警</div>
      </div>
    </div>
    <hite-beeper type="timer" :timeout="config.dataRefreshSeconds" @beep="loadData"></hite-beeper>
  </industrial-screen-base-panel>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.alarm-container {
  width: 480px;
  height: 255px;

  font-weight: 400;
  font-size: 14px;
  color: #FFFFFF;
  line-height: 22px;
  text-align: left;
  font-style: normal;
  text-transform: none;

  display: flex;
  flex-direction: column;

  .alarm-count-container {
    width: 100%;
    height: 115px;
    display: flex;
    flex-direction: row;
    justify-content: space-around;
    padding-top: 28px;

    .alarm-count-level-container {
      display: flex;
      flex-direction: column;

      .alarm-count-level-count {
        display: flex;
        justify-content: center;
        width: 70px;
        height: 53px;
        font-size: 24px;
        line-height: 53px;
      }

      .alarm-count-level-label {
        display: flex;
        justify-content: center;
        width: 70px;
        height: 22px;
      }
    }
  }

  .alarm-list-container {
    width: 100%;
    height: 126px;
    padding: 5px 13px 5px 13px;

    .alarm-item {
      width: 454px;
      height: 116px;

      .alarm-item-bg {
        position: absolute;
      }

      .alarm-item-span1 {
        position: absolute;
        left: 20px;
        top: 13px;
        width: 410px;
        text-overflow: ellipsis;
        overflow: hidden;
        white-space: nowrap;
      }

      .alarm-item-span2 {
        position: absolute;
        left: 20px;
        top: 52px;
      }

      .alarm-item-span3 {
        position: absolute;
        left: 260px;
        top: 52px;
      }

      .alarm-item-span4 {
        position: absolute;
        left: 20px;
        top: 80px;
      }

      .alarm-item-span5 {
        position: absolute;
        left: 260px;
        top: 80px;
      }
    }

    .alarm-list-empty{
      text-align: center;
      line-height: 116px;
      font-weight: 400;
      font-size: 14px;
      color: #FFFFFF;
      font-style: normal;
      text-transform: none;
    }
  }

}
</style>
