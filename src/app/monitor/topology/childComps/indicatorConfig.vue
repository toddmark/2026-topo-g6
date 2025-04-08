<template>
  <hite-row>
    <hite-col :span="24">
      <hite-select
        v-model="currentValue.name"
        :options="options"
        @change="changeCurrentType"
      ></hite-select>
    </hite-col>
    <template v-if="config != null && config.type === 'range'">
      <hite-col :span="19" class="slider">
        <span class="label">阈值范围</span>
        <el-slider
          ref="topo-edit-slider"
          v-model="currentValue.range"
          @change="sliderChange"
          range
          :min="config.rangeMin"
          :max="config.rangeMax"
          :format-tooltip="formatTooltip"
        >
        </el-slider>
      </hite-col>
      <hite-col :push="1" :span="2">
        <div class="reverse-btn" @click="reverseClick">
          <svg class="hite-iconfont">
            <use xlink:href="#icon-qiehuan"></use>
          </svg>
        </div>
      </hite-col>
    </template>
    <template v-else-if="config != null && config.type === 'options'">
      <hite-col :span="24" class="options">
        <span class="label">指标选项</span>
        <hite-select v-model="currentValue.option" @change="changeCurrentColor">
          <el-option
            v-for="(option, index) in config.options"
            :key="index + option.value"
            :value="option"
            :label="option.value"
          >
            <span
              class="label-color"
              :style="`background: ${option.color}`"
            ></span>
            <span>{{ option.value }}</span>
          </el-option>
        </hite-select>
      </hite-col>
    </template>
  </hite-row>
</template>

<script>
import service from "@/api/display/indicator.js";
export default {
  name: "TopoIndicatorConfig",
  components: {},
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    value: { name: "" },
    meta: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      currentValue: this.value || {},
      data: [],
    };
  },
  watch: {
    meta: {
      handler(v) {
        this.data.splice(0, this.data.length);
        if (v != "") {
          service
            .getIndicatorConfig(v, "1")
            .then((res) => {
              if (res.status == 200) {
                this.data = res.data.filter((item) => item.selected);
              } else {
                this.$error("读取失败", res);
              }
            })
            .catch((err) => {
              this.$error("读取失败", err);
            });
        }
      },
      immediate: true,
    },
    value: {
      handler(val) {
        this.currentValue = val;
      },
      deep: true,
    },
    currentValue: {
      handler(val) {
        // this.$emit("change", val, this.config);
      },
      deep: true,
    },
  },
  computed: {
    options() {
      let res = [];
      for (let item of this.data) {
        res.push({ value: item.name, label: item.label });
      }
      return res;
    },
    config() {
      if (
        this.currentValue != null &&
        this.currentValue.name != null &&
        this.currentValue.name != ""
      ) {
        if (this.data != null) {
          for (let item of this.data) {
            if (item.name == this.currentValue.name) {
              if (item.name === "system.upTime" || item.name === "database_system.upTime" || item.name === "middleware_system.upTime") {
                item.config.rangeMin = 0;
                item.config.rangeMax = 24;
                this.currentValue.reverse = true;
              }
              return item.config;
            }
          }
        }
      }
      return null;
    },
  },
  updated() {
    this.modiyfSlider();
  },
  methods: {
    modiyfSlider() {
      // 这个方法hack处理slider上三种颜色
      if (this.$refs["topo-edit-slider"]) {
        const sliderDom = this.$refs["topo-edit-slider"].$el;
        const container =
          sliderDom.getElementsByClassName("el-slider__runway")[0];
        const middleDom = container.getElementsByClassName("el-slider__bar")[0];
        const left = parseInt(middleDom.style.left);
        const width = parseInt(middleDom.style.width);
        middleDom.style.background = "#f3ce2c";
        if (sliderDom.getAttribute("data-modify")) {
          const leftDom =
            container.getElementsByClassName("left-slider-bar")[0];
          const rightDom =
            container.getElementsByClassName("right-slider-bar")[0];
          leftDom.style = `width: ${left}%; left: 0%;background: #5dbc50;`;
          rightDom.style = `width: ${
            100 - left - width
          }%; right: 0%;background: #f23a3f;`;
        } else {
          const leftDom = document.createElement("div");
          leftDom.className = "el-slider__bar left-slider-bar";
          leftDom.style = `width: ${left}%; left: 0%;background: #5dbc50;`;
          const rightDom = document.createElement("div");
          rightDom.className = "el-slider__bar right-slider-bar";
          rightDom.style = `width: ${
            100 - left - width
          }%; right: 0%;background: #f23a3f;`;
          container.appendChild(leftDom);
          container.appendChild(rightDom);
          sliderDom.setAttribute("data-modify", true);
        }

        if (this.currentValue.reverse) {
          this.reverseSliderColor();
        }
      }
    },
    reverseClick() {
      this.currentValue.reverse = !this.currentValue.reverse;
      this.reverseSliderColor();
      this.$emit("change", this.currentValue);
    },

    reverseSliderColor() {
      const sliderDom = this.$refs["topo-edit-slider"].$el;
      const container =
        sliderDom.getElementsByClassName("el-slider__runway")[0];
      const leftDom = container.getElementsByClassName("left-slider-bar")[0];
      const rightDom = container.getElementsByClassName("right-slider-bar")[0];
      const tempBg = leftDom.style.background;
      leftDom.style.background = rightDom.style.background;
      rightDom.style.background = tempBg;
    },

    changeCurrentType(val) {
      const typeObj = this.data.filter((item) => item.name === val)[0];
      if (typeObj) {
        this.currentValue.color = typeObj.components;
      }
      this.$emit("change", this.currentValue, this.config);
    },

    changeCurrentColor(val) {
      // const typeObj = this.data.filter((item) => item.name === val)[0];
      // if (typeObj) {
      //   this.currentValue.color = typeObj.components;
      // }
      this.$emit("change", this.currentValue, this.config);
    },
    sliderChange(val) {
      this.currentValue.range = val;
      this.$emit("change", this.currentValue, this.config);
    },

    formatTooltip(value) {
      let res = value;
      if(this.currentValue.name ==='system.upTime' || this.currentValue.name === "database_system.upTime" || this.currentValue.name === "middleware_system.upTime") {
        res += 'h';
      } else {
        res += '%';
      }
      return res;
    },
  },
};
</script>

<style lang="scss" scoped>
.slider,
.options {
  margin-top: 10px;
}
.label {
  position: absolute;
  left: -63px;
  top: 46px;
  color: var(--basic-font-color);
  font-weight: normal;
  // color: #606266;
  font-size: 14px;
}
.label-color {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.reverse-btn {
  display: inline-block;
  padding: 2px;
  width: 28px;
  height: 28px;
  position: relative;
  top: 14px;
  z-index: 1;
  border-radius: 2px;
  border: 1px solid #d9d9d9;
  transform: scale(0.7);
  cursor: pointer;
}
.scale {
  width: 100%;
  clear: both;
  font-size: 12px;
  position: absolute;
  bottom: -10px;
  color: var(--basic-font-color);
  .end {
    position: absolute;
    right: 42px;
  }
}
</style>
