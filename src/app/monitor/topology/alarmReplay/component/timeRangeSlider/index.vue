<template>
  <div class="time-range-slider">
    <div class="timeline" ref="timeline" @click="handleTimelineClick">
      <!-- 时间轴背景 -->
      <div
        ref="ticksContainer"
        class="ticks-container"
        @click="handleTimelineBgClick"
      ></div>

      <!-- 范围选择遮罩层 -->
      <div class="range-mask" :style="rangeMaskStyle" @mousedown="startDrag">
        <!-- 左侧拖拽手柄 -->
        <!-- <div
          class="handle left-handle"
          @mousedown="startResize('left', $event)"
        ></div> -->

        <!-- 右侧拖拽手柄 -->
        <div
          class="handle right-handle"
          @mousedown="startResize('right', $event)"
        ></div>
      </div>
    </div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.time-range-slider {
  .timeline {
    position: relative;
    margin-left: 65px;
    width: 100%;
    height: 65px;
    border-radius: 4px;
    cursor: pointer;
    user-select: none;

    .ticks-container {
      height: 50%;
      position: absolute;
      top: 15px;
      left: 0;
      right: 0;
      border-radius: 3px;
      z-index: 4;
    }

    .range-mask {
      position: absolute;
      top: 0;
      height: 100%;
      background-color: rgba(64, 158, 255, 0.3);
      cursor: default;

      .handle {
        position: absolute;
        width: 3px;
        height: 100%;
        background-color: #004f87;
        cursor: col-resize;

        &.left-handle {
          left: -4px;
        }

        &.right-handle {
          right: -3px;
          z-index: 9;
        }
      }
    }

    ::v-deep {
      .time-ticks {
        position: absolute;
        height: 75%;
        top: 0;
        left: 0;
        right: 0;
        z-index: 4;
        pointer-events: none;

        .time-tick {
          position: absolute;
          width: 3px;
          height: 16px;
          background-color: #4caf39;
        }
        .time-label {
          position: absolute;
          margin-left: -65px;
          bottom: -25px;
          width: 130px;
          font-size: 12px;
          color: var(--basic-font-color);
        }
        .time-tick-create {
          position: relative;
          font-size: 20px;
          .create-icon {
            position: absolute;
            top: -12px;
            left: 50%;
            transform: translateX(-50%);
            width: 0;
            height: 0;
            /* Downward equilateral triangle, side = 10px, height ~= 8.66px */
            border-width: 10px 5px 0 5px;
            border-style: solid;
            border-color: #F84040 transparent  transparent transparent;
          }
        }
        .time-tick-recover {
          position: relative;
          font-size: 20px;
          .recover-icon {
            position: absolute;
            bottom: -34px;
            left: 50%;
            transform: translateX(-50%);
            width: 0;
            height: 0;
            /* Upward equilateral triangle, side = 10px, height ~= 8.66px */
            border-width: 0 5px 10px 5px;
            border-style: solid;
            border-color: transparent transparent #4caf39 transparent;
          }
        }
      }
    }
  }
}
</style>
