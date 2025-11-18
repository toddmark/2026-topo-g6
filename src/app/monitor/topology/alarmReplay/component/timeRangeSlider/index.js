import { getAlarmTimeResult } from "./utils.js";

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
      default: 60,
    },
    currentTime: {
      type: Number,
      default: 0,
    },
    alarmList: {
      type: Array,
    },
    container: HTMLDivElement,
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
      // 间隔宽度
      spaceWidth: 8,
    };
  },
  computed: {
    // 计算遮罩层样式
    rangeMaskStyle() {
      const timelineWidth = this.$refs.timeline
        ? this.$refs.timeline.offsetWidth
        : 1000;
      const left = (this.rangeStart / this.totalTime) * 100;
      const width = (this.rangeEnd - this.rangeStart);

      return {
        left: `${left}%`,
        width: `${width}px`,
      };
    },
    // 计算时长
    duration() {
      return this.rangeEnd - this.rangeStart;
    },

    // 计算刻度间隔
    TotalTick() {
      return this.totalTime / this.interval;
    },
  },
  watch: {
    currentTime(newVal) {
      const startTime = new Date(this.timeRange[0]).getTime();
      const offset =  Math.floor((newVal - startTime) / 1000 / this.interval) * this.spaceWidth;
      this.rangeEnd = offset;
      this.renderContainerScroll();
    },
    timeRange(newVal) {
      this.renderTimeSlider();
    },
    rangeEnd(newVal) {
      this.rangeEnd = Math.floor(newVal / this.spaceWidth) * this.spaceWidth;
    },
    alarmList(newVal) {
      this.getTimeScanData();
    },
  },
  mounted() {
    this.renderTimeSlider();
  },
  activated() {
    // 每次激活组件时，重新计算rangeMaskStyle
    this.renderContainerScroll();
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
      this.rangeEnd = clickX;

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
          spaceWidth: this.spaceWidth,
          start: this.rangeStart,
          end: this.rangeEnd,
          duration: this.duration,
          currentTime:
            new Date(this.timeRange[0]).getTime() + this.rangeEnd * 1000,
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
      const container = this.$refs.ticksContainer;

      // 生成刻度线
      let ticks = "";
      let count = 0;

      for (let time = 0; time < this.TotalTick; time++) {
        // 每隔20个刻度线添加一个时间标签
        const timeLabelStamp =
          new Date(this.timeRange[0]).getTime() + this.interval * time * 1000;
        const timeLabel = this.__formatTime(timeLabelStamp);
        if (count % 30 === 0) {
          ticks += `<div class="time-label" style="left: ${
            time * this.spaceWidth
          }px;">${timeLabel}</div>`;
        }
        count++;
        // 添加刻度线元素，固定宽度为5px
        ticks += `
          <div class="time-tick" data-index="${time}" data-timeStamp="${new Date(timeLabelStamp).toLocaleString()}" style="left: ${
          time * this.spaceWidth
        }px; width: 3px;"></div>
        `;
      }

      // 添加刻度线容器
      container.innerHTML = `<div class="time-ticks">${ticks}</div>`;
    },

    renderTimeSliderData(data) {
      const ticksContainer = this.$refs.ticksContainer;
      const allTicks = ticksContainer.querySelectorAll(".time-tick");

      // 使用文档片段减少重排重绘
      const fragmentCache = new Map();

      for (let i = 0; i < data.length; i++) {
        const domTickIndex = i;
        const currentTickData = data[i];
        let currentTickDom = allTicks[domTickIndex];

        if (!currentTickDom) continue;

        // 先清除之前的标记
        currentTickDom.innerHTML = '';

        // 创建文档片段
        let fragment = document.createDocumentFragment();

        if (currentTickData.alarmCreateCount > 0) {
          const createDiv = document.createElement('div');
          createDiv.className = 'time-tick-create';
          const createSpan = document.createElement('span');
          createSpan.className = 'create-icon';
          createDiv.appendChild(createSpan);
          fragment.appendChild(createDiv);
        }

        if (currentTickData.alarmRecoverCount > 0) {
          const recoverDiv = document.createElement('div');
          recoverDiv.className = 'time-tick-recover';
          const recoverSpan = document.createElement('span');
          recoverSpan.className = 'recover-icon';
          recoverDiv.appendChild(recoverSpan);
          fragment.appendChild(recoverDiv);
        }

        // 将文档片段添加到DOM中
        currentTickDom.appendChild(fragment);

        // 设置背景颜色
        if (currentTickData.maxAlarmLevel > 0) {
          const color = this.__getAlarmLevelColorValue(
            currentTickData.maxAlarmLevel
          );
          currentTickDom.style.backgroundColor = color;
        } else {
          // 重置背景颜色
          currentTickDom.style.backgroundColor = '';
        }
      }
    },

    getTimeScanData() {
      /* props 是一个数组包含以下数据:{"alarmTime": "2025-09-26 10:32:28", "recoverTime": "2025-09-26 10:44:09", "alarmLevel": 3}
        timeRange 包含了起止时间。现在要求，以每10秒为一个时间间隔，计算出timeRange的时间范围内。每10秒的告警的数量和告警等级和恢复数量
      */

      // 运行统计并获取结果

      const statisticsResult = getAlarmTimeResult({
        alarmList: this.alarmList,
        timeRange: this.timeRange,
      });
      this.renderTimeSliderData(statisticsResult);
    },

    renderContainerScroll() {
      const scrollContainer = this.container;
      // 完善这个函数，每次调用的时候，获取 .range-mask 的宽度，每当 range-mask 右端靠近屏幕右边200px以内，修改 scrollContainer 的 scrollLeft 属性，来确保 range-mask 在视图中

      this.$nextTick(() => {
        const rangeMask = this.$refs.timeline.querySelector(".range-mask");
        if (rangeMask) {
          const maskRect = rangeMask.getBoundingClientRect();
          const containerRect = scrollContainer.getBoundingClientRect();

          // 计算range-mask右端点相对于容器的位置
          const maskRight = maskRect.right - containerRect.left;
          console.log(`☢️ ~ renderContainerScroll ~ containerRect.left:`, containerRect.left)
          console.log(`☢️ ~ renderContainerScroll ~ maskRect.right:`, maskRect.right)
          console.log(`☢️ ~ renderContainerScroll ~ maskRight:`, maskRight)

          // 当range-mask右端靠近屏幕右边200px以内时，调整scrollLeft
          if (maskRight > containerRect.width - 200) {
            const scrollAmount = maskRight - (containerRect.width - 200);
            scrollContainer.scrollLeft += scrollAmount;
          }
          if (maskRight < containerRect.left + 200) {
            const scrollAmount = maskRight - (containerRect.left + 50);
            scrollContainer.scrollLeft += scrollAmount;
          }
        }
      });
    },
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
