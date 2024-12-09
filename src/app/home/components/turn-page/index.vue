<template>
  <div class="turn-page-wrapper" ref="turnPageWrapper" :style="{height: 52 * scaleRitio + 'px'}">
    <div class="digit_set digit_set_left">
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == num, previous: preLeftNum == num && preLeftNum !== currLeftNum}" v-for="num in [0 ,1, 2, 3, 4, 5, 6, 7, 8, 9]" :key="num">
        <div class="digit_top"><span class="digit_wrap" :style="{'line-height': 48 * scaleRitio + 'px', 'font-size': 32 * scaleRitio + 'px'}">{{num}}</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap" :style="{'line-height': 48 * scaleRitio + 'px', 'font-size': 32 * scaleRitio + 'px'}">{{ num }}</span></div>
        <div class="shadow_bottom"></div>
      </div>
    </div>
    <div class="digit_set digit_set_right">
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == num, previous: preRightNum == num && preRightNum !== currRightNum}" v-for="num in [0 ,1, 2, 3, 4, 5, 6, 7, 8, 9]" :key="num">
        <div class="digit_top"><span class="digit_wrap" :style="{'line-height': 48 * scaleRitio + 'px', 'font-size': 32 * scaleRitio + 'px'}">{{ num }}</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap" :style="{'line-height': 48 * scaleRitio + 'px', 'font-size': 32 * scaleRitio + 'px'}">{{ num }}</span></div>
        <div class="shadow_bottom"></div>
      </div>
    </div>
    <i class="iconfont more" :style="'color:'+ moreColor +';'" v-if="showMore">&#xe623;</i>
  </div>
</template>
<script>
import './style.scss';

export default {
  name: "turnPage",
  props: {
    value: {
      type: Number,
      default: 0
    },
    color: {
      type: String,
    },
    moreColor: {
      type: String,
    },
  },
  data() {
    return {
      currLeftNum: this.value <= 99? Math.floor(this.value / 10): 9,
      currRightNum: this.value <= 99? this.value % 10: 9,
      preLeftNum: null,
      preRightNum: null,
      showMore: this.value > 99,
      scaleRitio: 1,
      resizeObserver:null,
    };
  },
  watch: {
    value(val) {
      this.preLeftNum = this.currLeftNum
      this.preRightNum = this.currRightNum
      if(val <= 99) {
        this.currLeftNum = Math.floor(val / 10)
        this.currRightNum = val % 10
      } else {
        this.currLeftNum = 9
        this.currRightNum = 9
      }
      this.showMore = val > 99
    }
  },
  mounted() {
    this.changeSize()
    if (!this.resizeObserver) {
      this.resizeObserver = new ResizeObserver(items => {
        items.forEach(() => {
          this.changeSize()
        })
      });
      this.$nextTick(() => {
        if (!this.$refs.turnPageWrapper) return;
        this.resizeObserver.observe(this.$refs.turnPageWrapper);
      })
    }
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  },
  methods: {
    changeSize() {
      const offsetWidth = this.$refs.turnPageWrapper.offsetWidth
      this.scaleRitio = offsetWidth / 66.0
    }
  },
};
</script>

<style lang="scss" scoped>
  
</style>
