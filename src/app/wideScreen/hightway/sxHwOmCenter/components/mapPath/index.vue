<template>
  <div class="map-path">
    <div class="arc-left"></div>
    <div class="arc-right"></div>
    <div class="position position1">
      <div class="position-title position-title-left">
        <span class="text">大同市</span>
      </div>
    </div>
    <div class="position position2">
      <div class="position-title position-title-left">
        <span class="text">忻州市</span>
      </div>
    </div>
    <div
      class="position position3 position-fault"
      @mouseenter="handlerMouseEnter"
      @mouseleave="handlerMouseLeave"
    >
      <div class="position-title position-title-left">
        <span class="text">太原市</span>
      </div>
      <div v-show="showFaultInfo" class="fault-info"></div>
    </div>
    <div class="position position4">
      <div class="position-title position-title-left">
        <span class="text">临汾市</span>
      </div>
    </div>
    <div class="position position5">
      <div class="position-title position-title-left">
        <span class="text">运城市</span>
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.map-path {
  width: 100%;
  height: 100%;
  background-image: url("~static/images/industrialScreen/highway/sxHwOmCenter/map.svg");
  background-size: 100% 100%;
  position: relative;

  .arc-left {
    position: absolute;
    left: -248px;
    top: 50%;
    transform: translateY(-50%);
    width: 138px;
    height: 466px;
    background-image: url("~static/images/industrialScreen/highway/sxHwOmCenter/arc_left.png");
    background-size: 100% 100%;
  }

  .arc-right {
    position: absolute;
    right: -248px;
    top: 50%;
    transform: translateY(-50%);
    width: 138px;
    height: 466px;
    background-image: url("~static/images/industrialScreen/highway/sxHwOmCenter/arc_right.png");
    background-size: 100% 100%;
  }
}

.fault-info {
  position: absolute;
  left: 94px;
  top: -20px;
  width: 502px;
  height: 203px;
  background-image: url("~static/images/industrialScreen/highway/sxHwOmCenter/group.png");
  background-size: 100% 100%;
  cursor: initial;
}

.position {
  width: 100px;
  height: 100px;
  background-image: url("~static/images/industrialScreen/highway/sxHwOmCenter/position_green.png");
  background-size: 100% 100%;
  position: absolute;
  .position-title {
    position: absolute;
    width: 106px;
    height: 28px;
    background-size: 100% 100%;
    display: flex;
    align-items: center;
    .text {
      position: absolute;
      white-space: nowrap;
      font-weight: 400;
      font-size: 17px;
      color: #ffffff;
      line-height: 17px;
    }
  }
  .position-title-left {
    left: -83px;
    top: 27px;
    background-image: url("~static/images/industrialScreen/highway/position_title_left.svg");
    .text {
      right: 16px;
    }
  }
  .position-title-right {
    right: -83px;
    top: 27px;
    background-image: url("~static/images/industrialScreen/highway/position_title_right.svg");
    .text {
      left: 16px;
    }
  }

  &.position-fault {
    cursor: pointer;
    background-image: url("~static/images/industrialScreen/highway/sxHwOmCenter/position_red.png");
    .position-title-left {
      background-image: url("~static/images/industrialScreen/highway/position_title_left_fault.svg");
    }
  }
}

.position1 {
  top: 10px;
  left: 236px;
}

.position2 {
  top: 191px;
  left: 175px;
}

.position3 {
  top: 262px;
  left: 162px;
}

.position4 {
  bottom: 142px;
  left: 88px;
}

.position5 {
  bottom: 30px;
  left: 18px;
}
</style>
