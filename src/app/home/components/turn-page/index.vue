<template>
  <div class="turn-page-wrapper">
    <div class="digit_set digit_set_left">
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 0, previous: preLeftNum == 0}">
        <div class="digit_top"><span class="digit_wrap">0</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">0</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 1, previous: preLeftNum == 1}">
        <div class="digit_top"><span class="digit_wrap">1</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">1</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 2, previous: preLeftNum == 2}">
        <div class="digit_top"><span class="digit_wrap">2</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">2</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 3, previous: preLeftNum == 3}">
        <div class="digit_top"><span class="digit_wrap">3</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">3</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 4, previous: preLeftNum == 4}">
        <div class="digit_top"><span class="digit_wrap">4</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">4</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 5, previous: preLeftNum == 5}">
        <div class="digit_top"><span class="digit_wrap">5</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">5</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 6, previous: preLeftNum == 6}">
        <div class="digit_top"><span class="digit_wrap">6</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">6</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 7, previous: preLeftNum == 7}">
        <div class="digit_top"><span class="digit_wrap">7</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">7</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 8, previous: preLeftNum == 8}">
        <div class="digit_top"><span class="digit_wrap">8</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">8</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 9, previous: preLeftNum == 9}">
        <div class="digit_top"><span class="digit_wrap">9</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">9</span></div>
        <div class="shadow_bottom"></div>
      </div>
    </div>
    <div class="digit_set digit_set_right">
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 0, previous: preRightNum == 0}">
        <div class="digit_top"><span class="digit_wrap">0</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">0</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 1, previous: preRightNum == 1}">
        <div class="digit_top"><span class="digit_wrap">1</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">1</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 2, previous: preRightNum == 2}">
        <div class="digit_top"><span class="digit_wrap">2</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">2</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 3, previous: preRightNum == 3}">
        <div class="digit_top"><span class="digit_wrap">3</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">3</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 4, previous: preRightNum == 4}">
        <div class="digit_top"><span class="digit_wrap">4</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">4</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 5, previous: preRightNum == 5}">
        <div class="digit_top"><span class="digit_wrap">5</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">5</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 6, previous: preRightNum == 6}">
        <div class="digit_top"><span class="digit_wrap">6</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">6</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 7, previous: preRightNum == 7}">
        <div class="digit_top"><span class="digit_wrap">7</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">7</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 8, previous: preRightNum == 8}">
        <div class="digit_top"><span class="digit_wrap">8</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">8</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 9, previous: preRightNum == 9}">
        <div class="digit_top"><span class="digit_wrap">9</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">9</span></div>
        <div class="shadow_bottom"></div>
      </div>
    </div>
  </div>
</template>
<script>
import './style.scss';

export default {
  name: "turnPage",
  props: {
    leftNum: {
      type: Number,
      default: 0
    },
    rightNum: {
      type: Number,
      default: 0
    },
    color: {
      type: String,
    }
  },
  data() {
    return {
      currLeftNum: this.leftNum,
      currRightNum: this.rightNum,
      preLeftNum: null,
      preRightNum: null
    };
  },
  watch: {
    leftNum(val) {
      this.preLeftNum = this.currLeftNum
      this.currLeftNum = val
    },
    rightNum(val) {
      this.preRightNum = this.currRightNum
      this.currRightNum = val
    }
  },
  mounted() {
  },
  methods: {

  },
};
</script>

<style lang="scss" scoped>
  
</style>
