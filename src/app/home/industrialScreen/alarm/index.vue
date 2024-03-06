<template>
  <industrial-screen-base-panel :title="config.title" ref="basePanel">
    <div class="alarm-container">
      <div class="alarm-count-container">
        <div class="alarm-count-level-container" v-for="level in alarmLevels" :key="level.value">
          <div class="alarm-count-level-count"
               :style="{'background-image': 'url(/static/images/industrialScreen/alarm'+level.value+'bg.svg)'}">
            {{ alarmData["" + level.value].length }}
          </div>
          <div class="alarm-count-level-label">{{ level.label }}</div>
        </div>
      </div>
      <div class="alarm-list-container">
        <el-carousel v-if="isReady && playList.length" height="107px" direction="vertical" :initial-index="startIndex"
                     :autoplay="false" :interval="dataChangeSeconds*1000" indicator-position="none" arrow="never"
                     :loop="true">
          <el-carousel-item v-for="item in playList" :key="item.id">
            <div class="alarm-item">
              <hite-lottie :options="jsonImages[item.alarmLevel-1]" class="alarm-item-bg" />
            </div>
          </el-carousel-item>
        </el-carousel>
      </div>
    </div>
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
    padding: 7px 13px 7px 13px;

    .alarm-item {
      width: 454px;
      height: 112px;

      .alarm-item-bg{
        //position: absolute;
        width: 454px;
        height: 112px;
      }
    }
  }

}
</style>
