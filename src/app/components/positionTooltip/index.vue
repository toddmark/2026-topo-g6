<template>
  <Teleport to="body">
    <div ref="box" class="position-tooltip" v-show="show" :style="computePosition">
      <slot></slot>
    </div>
  </Teleport>
</template>
<script>
import Teleport from 'vue2-teleport';

export default {
  name: "PositionTooltip",
  components: {
    Teleport
  },
  props: {
    show: {
      type: Boolean,
      default: false
    },
    x: {
      type: Number,
      default: 0
    },
    y: {
      type: Number,
      default: 0
    },
    offsetX: {
      type: Number,
      default: 0
    },
    offsetY: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      boxWidth: 0,
      boxHeight: 0,
    };
  },
  watch: {
    show(newVal, oldVal) {
      // 此次设置为显示
      if (newVal) {
        // 但是上次没显示
        if (!oldVal) {
            this.setBoxWidthAndHeight();
        }
      }
    }
  },
  computed: {
    computePosition() {
      let left = this.x + this.offsetX
      let top = this.y + this.offsetY
      if(this.boxWidth && this.boxHeight) {
        const bodyWidth = document.body.offsetWidth
        const bodyHeight = document.body.offsetHeight
        if(this.x + this.offsetX + this.boxWidth > bodyWidth) {
          left = this.x - this.offsetX - this.boxWidth
          if(left < 0) {
            left = 0
          }
        }
        if(this.y + this.offsetY + this.boxHeight > bodyHeight) {
          top = this.y - this.offsetY - this.boxHeight
          if(top < 0) {
            top = 0
          }
        }

      }
      return {
        left: `${left}px`,
        top: `${top}px`,
      }
    }
  },
  methods: {
    setBoxWidthAndHeight() {
      // 使用宏任务，在下个事件循环获取已渲染好的dom
      setTimeout(() => {
        const { show } = this;
        const { box } = this.$refs;
        if (box && show) {
          this.boxWidth = box.offsetWidth;
          this.boxHeight = box.offsetHeight;
        }
      }, 0);
  }
  }
}
</script>
<style lang="scss">
.position-tooltip {
  position: fixed;
  z-index: 9999;
  pointer-events: none !important;
}
</style>
