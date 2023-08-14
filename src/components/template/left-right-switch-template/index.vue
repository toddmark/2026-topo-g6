<template>
  <div class="left-right-switch_container" :style="{height: height}">
    <div class="left" :style="isUnfold? 'width: '+ leftWidth +'px;': 'width: 0px;'">
      <div class="left-content">
        <slot name="leftside"></slot>
      </div>
      <div class="switch-div" @click="closeLeft">
        <svg-icon
          :icon-class="switchIcon"
          :key="switchIcon"
          style="width: 10px; height: 120px;"
        />
      </div>
    </div>
    <div class="right">
      <slot name="rightside"></slot>
    </div>
  </div>
</template>

<script>

export default {
  name: 'LeftRightSwitchTemplate',
  props: {
    leftWidth: {
      type: Number,
      default: 260
    },
    height: {
      type: String,
      default: '100%'
    }
  },
  computed: {
  },
  data(){
    return {
      $pageDirty: false,
      isUnfold: true, // 是否展开状态
      switchIcon: 'to-left',
    }
  },
  created() { },
  mounted() {
    
  },
  methods: {
    closeLeft() {
      this.isUnfold = !this.isUnfold
      this.switchIcon = this.isUnfold? 'to-left': 'to-right'
    },
  },
}
</script>
<style lang="scss" scoped>
.left-right-switch_container {
  display: flex;
  height: 100%;
  background: var(--main-wrapper-bg);
  .left {
    background: var(--leftside-body-bg);
    position: relative;
    height: 100%;
    .left-content {
      height: 100%;
      overflow: hidden;
    }
    .switch-div {
      width: 10px;
      height: 120px;
      position: absolute;
      right: -10px;
      top: 250px;
      cursor: pointer;
      z-index: 999;
    }
  }
  .right {
    flex: 1;
    height: 100%;
    position: relative;
    display: flex;
    flex-direction: column;
  }
}
</style>