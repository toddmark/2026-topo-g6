<template>
  <div class="map-path">
    <div class="position position1">
      <div class="position-title position-title-right">
        <span class="text">汤头收费站</span>
      </div>
    </div>
    <div class="position position2">
      <div class="position-title position-title-right">
        <span class="text">浑源西收费站</span>
      </div>
    </div>
    <div class="position position3">
      <div class="position-title position-title-left">
        <span class="text">王庄堡收费站</span>
      </div>
    </div>
    <div class="position position4">
      <div class="position-title position-title-right">
        <span class="text">应县收费站</span>
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.map-path {
  width: 100%;
  height: 100%;
  background-image: url("~static/images/industrialScreen/highway/datongSouthOamCenter/map.png");
  background-size: 100% 100%;
  position: relative;
}

.position {
  width: 100px;
  height: 100px;
  background-image: url("~static/images/industrialScreen/highway/datongSouthOamCenter/position.png");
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
}

.position1 {
  top: 62px;
  left: 629px;
}

.position2 {
  top: 134px;
  left: 631px;
}

.position3 {
  top: 156px;
  left: 474px;
}

.position4 {
  bottom: 106px;
  left: 170px;
}
</style>
