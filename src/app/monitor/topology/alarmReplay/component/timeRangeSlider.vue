<template>
  <div class="time-range-slider">
    <div class="timeline" ref="timeline" @click="handleTimelineClick">
      <!-- 时间轴背景 -->
      <div class="timeline-bg" @click="handleTimelineBgClick" v-html="renderTimeSlider()">
      </div>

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

<script>
export default {
  name: "TimeRangeSlider",
  props: {
    // 时间轴总时长(秒)
    totalTime: {
      type: Number,
      default: 7200, // 默认1小时
    },
    // 初始开始时间(秒)
    initialStart: {
      type: Number,
      default: 0,
    },
    // 初始结束时间(秒)
    initialEnd: {
      type: Number,
      default: 1800, // 默认30分钟
    },
    // 时间范围
    timeRange: {
      type: Array,
    },
    interval: {
      type: Number,
      default: 60
    },
    currentTime: {
      type: Number,
      default: 0
    }

  },
  data() {
    return {
      // 范围选择的开始时间(秒)
      rangeStart: this.initialStart,
      // 范围选择的结束时间(秒)
      rangeEnd: this.initialEnd,
      // 拖拽状态
      isDragging: false,
      isResizing: false,
      resizeType: null, // 'left' 或 'right'
      // 拖拽起始位置
      dragStartX: 0,
      dragStartRangeStart: 0,
      dragStartRangeEnd: 0,
      // 防抖定时器
      rangeChangeTimer: null,
    };
  },
  computed: {
    // 计算遮罩层样式
    rangeMaskStyle() {
      const timelineWidth = this.$refs.timeline
        ? this.$refs.timeline.offsetWidth
        : 1000;
      const left = (this.rangeStart / this.totalTime) * 100;
      const width = ((this.rangeEnd - this.rangeStart) / this.totalTime) * 100;

      return {
        left: `${left}%`,
        width: `${width}%`,
      };
    },
    // 计算时长
    duration() {
      return this.rangeEnd - this.rangeStart;
    },

    // 计算刻度间隔
    oneTick() {
      return this.totalTime / this.interval;
    }
  },
  watch: {
    currentTime(newVal){
      const offset = (newVal - new Date(this.timeRange[0]).getTime())/1000;
      this.rangeEnd = offset;
    },
    timeRange(newVal) {
      this.getTimeScanData();
    },
    rangeEnd(newVal) {
      this.rangeEnd = Math.floor(newVal/this.interval) * this.interval;
    }
  },
  mounted() {
    this.getTimeScanData();
  },
  methods: {
    // 格式化时间显示 (秒转为 MM:SS)
    formatTime(seconds) {
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins.toString().padStart(2, "0")}:${secs
        .toString()
        .padStart(2, "0")}`;
    },

    // 处理时间轴点击事件
    handleTimelineClick(event) {
      if (this.isDragging || this.isResizing) return;

      const timelineRect = this.$refs.timeline.getBoundingClientRect();
      const clickX = event.clientX - timelineRect.left;
      const timelineWidth = timelineRect.width;
      const clickTime = (clickX / timelineWidth) * this.totalTime;

      // 触发范围变更事件
      this.emitRangeChange();
    },

    // 处理时间轴背景点击事件
    handleTimelineBgClick(event) {
      // 阻止事件冒泡，避免同时触发timeline的点击事件
      event.stopPropagation();

      const timelineRect = this.$refs.timeline.getBoundingClientRect();
      const clickX = event.clientX - timelineRect.left;
      const timelineWidth = timelineRect.width;
      const clickRatio = clickX / timelineWidth;

      // 设置rangeEnd为点击位置对应的时间
      this.rangeEnd = clickRatio * this.totalTime;

      // 确保rangeEnd不超过totalTime且不小于rangeStart+最小范围(10秒)
      this.rangeEnd = Math.min(this.totalTime, this.rangeEnd);
      this.rangeEnd = Math.max(this.rangeStart + 10, this.rangeEnd);

      // 触发范围变更事件
      this.emitRangeChange();
    },

    // 开始拖拽
    startDrag(event) {
      return;
      event.preventDefault();
      this.isDragging = true;
      this.dragStartX = event.clientX;
      this.dragStartRangeStart = this.rangeStart;
      this.dragStartRangeEnd = this.rangeEnd;

      document.addEventListener("mousemove", this.onDrag);
      document.addEventListener("mouseup", this.stopDrag);
    },

    // 拖拽过程中
    onDrag(event) {
      if (!this.isDragging) return;

      const timelineWidth = this.$refs.timeline.offsetWidth;
      const deltaX = event.clientX - this.dragStartX;
      const deltaTime = (deltaX / timelineWidth) * this.totalTime;

      let newStart = this.dragStartRangeStart + deltaTime;
      let newEnd = this.dragStartRangeEnd + deltaTime;

      // 边界检查
      if (newStart < 0) {
        newStart = 0;
        newEnd = this.dragStartRangeEnd - this.dragStartRangeStart;
      } else if (newEnd > this.totalTime) {
        newEnd = this.totalTime;
        newStart =
          this.totalTime - (this.dragStartRangeEnd - this.dragStartRangeStart);
      }

      this.rangeStart = newStart;
      this.rangeEnd = newEnd;

      // 触发范围变更事件
      this.emitRangeChange();
    },

    // 停止拖拽
    stopDrag() {
      this.isDragging = false;
      document.removeEventListener("mousemove", this.onDrag);
      document.removeEventListener("mouseup", this.stopDrag);
    },

    // 开始调整大小
    startResize(type, event) {
      event.stopPropagation();
      this.isResizing = true;
      this.resizeType = type;
      this.dragStartX = event.clientX;
      this.dragStartRangeStart = this.rangeStart;
      this.dragStartRangeEnd = this.rangeEnd;

      document.addEventListener("mousemove", this.onResize);
      document.addEventListener("mouseup", this.stopResize);
    },

    // 调整大小过程中
    onResize(event) {
      if (!this.isResizing) return;

      const timelineWidth = this.$refs.timeline.offsetWidth;
      const deltaX = event.clientX - this.dragStartX;
      const deltaTime = (deltaX / timelineWidth) * this.totalTime;

      if (this.resizeType === "left") {
        let newStart = this.dragStartRangeStart + deltaTime;
        // 限制最小范围(例如10秒)
        newStart = Math.min(newStart, this.rangeEnd - 10);
        // 限制边界
        newStart = Math.max(0, newStart);
        this.rangeStart = newStart;
      } else if (this.resizeType === "right") {
        let newEnd = this.dragStartRangeEnd + deltaTime;
        // 限制最小范围(例如10秒)
        newEnd = Math.max(newEnd, this.rangeStart);
        // 限制边界
        newEnd = Math.min(this.totalTime, newEnd);
        this.rangeEnd = newEnd;
      }

      // 触发范围变更事件
      this.emitRangeChange();

      // 触发父容器滚动事件
      this.emitContainerScroll(event);
    },

    // 停止调整大小
    stopResize() {
      this.isResizing = false;
      this.resizeType = null;
      document.removeEventListener("mousemove", this.onResize);
      document.removeEventListener("mouseup", this.stopResize);
    },

    // 触发范围变更事件
    emitRangeChange() {
      // 用debounce来限制触发频率
      if (this.rangeChangeTimer) {
        clearTimeout(this.rangeChangeTimer);
      }
      this.rangeChangeTimer = setTimeout(() => {
        this.$emit("range-change", {
          start: this.rangeStart,
          end: this.rangeEnd,
          duration: this.duration,
          currentTime: new Date(this.timeRange[0]).getTime() + this.rangeEnd * 1000
        });
      }, 100); // 100ms的防抖延迟
    },

    // 触发容器滚动事件
    emitContainerScroll(event) {
      const innerWidth = window.innerWidth;
      const { screenX } = event;
      if (screenX < innerWidth * 0.15 || screenX > innerWidth * 0.9) {
        this.$emit("container-scroll", {
          direction: screenX < innerWidth * 0.5 ? "left" : "right",
        });
      }
    },
    renderTimeSlider() {
      /*在这个函数中实现以下功能：
      1. 根据 interval 和 timeRange 计算出时间轴的刻度值和刻度线。
      2. 刻度线绘制成竖状条形，间距 5px 绘制在  class.timeline-bg
      */

      // 生成刻度线
      let ticks = '';
      let count = 0;

      const totalLength = this.oneTick;

      for (let time = 0; time <= totalLength; time ++) {
        // 每隔10个刻度线添加一个时间标签
        if (count % 20 === 0) {
          const timeLabelStamp = new Date(this.timeRange[0]).getTime() + this.interval * time * 1000;
          const timeLabel = this.__formatTime(timeLabelStamp);
          ticks += `<div class="time-label" style="left: ${time * 10}px;">${timeLabel}</div>`;
        }
        count++;
        // 添加刻度线元素，固定宽度为5px
        ticks += `
          <div class="time-tick" style="left: ${time * 10}px; width: 3px;"></div>
        `;
      }


      // 添加刻度线容器
      return `<div class="time-ticks">${ticks}</div>`;
    },

    getTimeScanData() {
      console.log(`☢️ ~ getTimeScanData ~ getTimeScanData:`)
    }
  },

  // 组件销毁前清理事件监听器
  beforeDestroy() {
    document.removeEventListener("mousemove", this.onDrag);
    document.removeEventListener("mouseup", this.stopDrag);
    document.removeEventListener("mousemove", this.onResize);
    document.removeEventListener("mouseup", this.stopResize);
    // 清理防抖定时器
    if (this.rangeChangeTimer) {
      clearTimeout(this.rangeChangeTimer);
    }
  },
};
</script>

<style lang="scss" scoped>
.time-range-slider {
  .timeline {
    position: relative;
    margin-left: 65px;
    width: 100%;
    height: 50px;
    border-radius: 4px;
    cursor: pointer;
    user-select: none;

    .timeline-bg {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 40px;
      border-radius: 3px;
      z-index: 4;
    }

    .range-mask {
      position: absolute;
      top: 0;
      height: 100%;
      background-color: rgba(64, 158, 255, 0.3);
      cursor: default;
      min-width: 10px;

      .handle {
        position: absolute;
        width: 3px;
        height: 50px;
        background-color: #004F87;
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
        top: 5px;
        left: 0;
        right: 0;
        height: 86px;
        transform: translateY(-50%);
        z-index: 4;
        pointer-events: none;

        .time-tick {
          position: absolute;
          top: 50%;
          width: 3px;
          height: 22px;
          background-color: #909399;
        }
        .time-label {
          position: absolute;
          margin-left: -65px;
          bottom: 0;
          width: 130px;
          font-size: 12px;
        }
      }
    }
  }
}
</style>
