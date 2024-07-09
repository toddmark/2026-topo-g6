<template>
  <div class="turn-page-wrapper">
    <div class="digit_set digit_set_left">
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 0, previous: preLeftNum == 0 && preLeftNum !== currLeftNum}">
        <div class="digit_top"><span class="digit_wrap">0</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">0</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 1, previous: preLeftNum == 1 && preLeftNum !== currLeftNum}">
        <div class="digit_top"><span class="digit_wrap">1</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">1</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 2, previous: preLeftNum == 2 && preLeftNum !== currLeftNum}">
        <div class="digit_top"><span class="digit_wrap">2</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">2</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 3, previous: preLeftNum == 3 && preLeftNum !== currLeftNum}">
        <div class="digit_top"><span class="digit_wrap">3</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">3</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 4, previous: preLeftNum == 4 && preLeftNum !== currLeftNum}">
        <div class="digit_top"><span class="digit_wrap">4</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">4</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 5, previous: preLeftNum == 5 && preLeftNum !== currLeftNum}">
        <div class="digit_top"><span class="digit_wrap">5</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">5</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 6, previous: preLeftNum == 6 && preLeftNum !== currLeftNum}">
        <div class="digit_top"><span class="digit_wrap">6</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">6</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 7, previous: preLeftNum == 7 && preLeftNum !== currLeftNum}">
        <div class="digit_top"><span class="digit_wrap">7</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">7</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 8, previous: preLeftNum == 8 && preLeftNum !== currLeftNum}">
        <div class="digit_top"><span class="digit_wrap">8</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">8</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currLeftNum == 9, previous: preLeftNum == 9 && preLeftNum !== currLeftNum}">
        <div class="digit_top"><span class="digit_wrap">9</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">9</span></div>
        <div class="shadow_bottom"></div>
      </div>
    </div>
    <div class="digit_set digit_set_right">
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 0, previous: preRightNum == 0 && preRightNum !== currRightNum}">
        <div class="digit_top"><span class="digit_wrap">0</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">0</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 1, previous: preRightNum == 1 && preRightNum !== currRightNum}">
        <div class="digit_top"><span class="digit_wrap">1</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">1</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 2, previous: preRightNum == 2 && preRightNum !== currRightNum}">
        <div class="digit_top"><span class="digit_wrap">2</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">2</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 3, previous: preRightNum == 3 && preRightNum !== currRightNum}">
        <div class="digit_top"><span class="digit_wrap">3</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">3</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 4, previous: preRightNum == 4 && preRightNum !== currRightNum}">
        <div class="digit_top"><span class="digit_wrap">4</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">4</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 5, previous: preRightNum == 5 && preRightNum !== currRightNum}">
        <div class="digit_top"><span class="digit_wrap">5</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">5</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 6, previous: preRightNum == 6 && preRightNum !== currRightNum}">
        <div class="digit_top"><span class="digit_wrap">6</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">6</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 7, previous: preRightNum == 7 && preRightNum !== currRightNum}">
        <div class="digit_top"><span class="digit_wrap">7</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">7</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 8, previous: preRightNum == 8 && preRightNum !== currRightNum}">
        <div class="digit_top"><span class="digit_wrap">8</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">8</span></div>
        <div class="shadow_bottom"></div>
      </div>
      <div class="digit" :style="{color: color}" :class="{active: currRightNum == 9, previous: preRightNum == 9 && preRightNum !== currRightNum}">
        <div class="digit_top"><span class="digit_wrap">9</span></div>
        <div class="shadow_top"></div>
        <div class="digit_bottom"><span class="digit_wrap">9</span></div>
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
      showMore: this.value > 99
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
    },
  },
  mounted() {
  },
  methods: {

  },
};
</script>

<style lang="scss" scoped>
  
</style>
