<template>
  <div class="template_switch_container" :style="{height: height}">
    <div class="left" :style="isUnfold? 'width: '+ leftWidth +'px;': 'width: 0px;'">
      <div class="left-content">
        <slot name="leftside"></slot>
      </div>
      <div class="switch-div" @mouseover="switchEnter" @mouseout="switchLeave"  @click="closeLeft">
        <svg-icon
          :icon-class="switchIcon"
          :key="switchIcon"
          style="width: 10px; height: 120px; margin-left: -1px;"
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
  name: 'templateSwitch',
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
      switchIcon: 'to-left-dark'
    }
  },
  created() { 
    this.switchIcon = this.$$theme == 'dark'? 'to-left-dark': 'to-left-light'
    const _this = this
    window.addEventListener("setItemEvent",function(e){
      if(e.key === "theme"){
        _this.switchIcon = this.$$theme == 'dark'? 'to-left-dark': 'to-left-light'
      }
    })
  },
  mounted() {
  },
  methods: {
    closeLeft() {
      this.isUnfold = !this.isUnfold
      this.switchIcon = this.isUnfold? (this.$$theme == 'dark'? 'to-left-dark': 'to-left-light'): (this.$$theme == 'dark'? 'to-right-dark': 'to-right-light')
    },
    switchEnter() {
      this.switchIcon = this.isUnfold? (this.$$theme == 'dark'? 'to-left-hover-dark': 'to-left-hover-light'): (this.$$theme == 'dark'? 'to-right-hover-dark': 'to-right-hover-light')
    },
    switchLeave() {
      this.switchIcon = this.isUnfold? (this.$$theme == 'dark'? 'to-left-dark': 'to-left-light'): (this.$$theme == 'dark'? 'to-right-dark': 'to-right-light')
    }
  },
}
</script>
<style lang="scss" scoped>
.template_switch_container {
  display: flex;
  height: 100%;
  background: var(--basic-bg-color);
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
      top: 50%;
      transform: translateY(-50%);
      cursor: pointer;
      z-index: 999;
    }
  }
  .right {
    flex: 1;
    height: 100%;
    overflow: hidden;
  }
}
</style>