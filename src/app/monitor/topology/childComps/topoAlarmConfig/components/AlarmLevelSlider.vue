<template>
  <el-slider
    ref="alarmLevelSlider"
    class="alarmLevelStyle"
    :value="alarmLevel"
    :step="1"
    :min="1"
    :max="alarmLevelMax"
    @input="alarmLevelInput"
    :show-tooltip="showAlarmSliderTip"
    :format-tooltip="formatTooltip"
  >
  </el-slider>
</template>

<script>
export default {
  name: "AlarmLevelSlider",
  props: {
    alarmLevel: {
      type: Number,
      default: 0,
    },
    alarmLevelMax: {
      type: Number,
      default: 5,
    },
  },
  data() {
    return {
      showAlarmSliderTip: true,
    };
  },
  computed: {
    alarmLevelSlider: {
      get() {
        return this.alarmLevel;
      },
      set(val) {
        this.$emit("update:alarmLevel", val)
      },
    }
  },
  mounted() {
    this.rePaintSlider();
  },
  methods: {
    // 添加格式化提示信息的方法
    formatTooltip(value) {
      const alarmOptions = this.__getTopoAlarmLevel();
      const levelTextMap = alarmOptions;
      return levelTextMap[value]?.label || `${value}级告警`;
    },

    alarmLevelInput(val) {
      this.updateSliderMasker(val);
      this.$emit('change', val);
    },

    updateSliderMasker(val) {
      this.$nextTick(() => {
        if (!this.$refs.alarmLevelSlider) {
          return;
        }

        const sliderContainer = this.$refs.alarmLevelSlider.$el;
        const rangeMasker = sliderContainer.querySelector(
          ".custom-slider-masker"
        );
        const singleSpanWidth = (100 / (this.alarmLevelMax - 1)).toFixed(2);

        if (rangeMasker) {
          const width = (val - 1) * singleSpanWidth + "%";
          rangeMasker.style.width = width;
        }
      });
    },

    rePaintSlider() {
      this.$emit("repaint-slider");

      this.$nextTick(() => {
        if (!this.$refs.alarmLevelSlider) {
          return;
        }

        const sliderContainer = this.$refs.alarmLevelSlider.$el;
        const sliderBar = sliderContainer.querySelector(".el-slider__runway");

        if (!sliderBar) return;

        const isExist = sliderContainer.querySelector(".custom-range");
        const singleSpanWidth = (100 / (this.alarmLevelMax - 1)).toFixed(2);

        if (!isExist) {
          const customRange = document.createElement("div");
          customRange.className = "custom-range";
          const fragment = document.createDocumentFragment();

          // 创建级别色块
          for (let i = 1; i <= this.alarmLevelMax; i++) {
            const span = document.createElement("span");
            span.className = `level-${i}`;
            if (i === this.alarmLevelMax) {
              span.className += " last";
            }
            span.style.background = this.__getAlarmLevelColorValue(i);
            // 这里需要从父组件获取颜色配置
            span.style.width = `${singleSpanWidth}%`;
            fragment.appendChild(span);
          }

          const rangeMasker = document.createElement("div");
          rangeMasker.className = "custom-slider-masker";
          const temp = (this.alarmLevel - 1) * singleSpanWidth + "%";
          rangeMasker.style.width = temp;
          fragment.appendChild(rangeMasker);

          customRange.appendChild(fragment);
          sliderBar.appendChild(customRange);
        }
      });
    },
  },
};
</script>

<style lang="scss">
.alarmLevelStyle {
  display: inline-block;
  width: 240px;
  .el-slider__runway {
    margin: 0;
  }
  .el-slider__bar {
    background-color: transparent;
  }

  .custom-range {
    position: absolute;
    width: 100%;
    height: 6px;
    top: -6px;

    span:last-child {
      width: 50px;
      height: 50px;
      display: block;
    }

    span {
      position: relative;
      display: inline-block;
      width: 25%;
      height: 8px;

      &.last {
        position: absolute;
        top: 5px;
      }

      &:after {
        content: "";
        display: block;
        width: 8px;
        height: 8px;
        background-color: #eee;
        position: absolute;
        top: 0px;
        right: -3px;
        border-radius: 50%;
        z-index: 1;
      }
    }

    .hint {
      border-top-left-radius: 50%;
      border-bottom-left-radius: 50%;
      // background-color: #44b2ff;
    }

    // .general {
    //   background-color: #f2eb40;
    // }
    // .lurgency {
    //   background-color: #f88240;
    // }
    // .senior {
    //   background-color: #ac2de9;
    // }
    // .urgency {
    //   background-color: #f84040;
    // }

    .custom-slider-masker {
      position: absolute;
      left: 0;
      top: 4px;
      width: 25%;
      background: #e5e7ec;
      height: 10px;
      border-radius: 2px;
    }
  }
}
</style>
