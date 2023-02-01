<template>
    <div class="left_right_container" :style="{backgroundColor: containerBackGroundColor, height: height}">
        <div class="left-side" :style="{width: lwidth + 'px'}">
            <slot name="leftside"></slot>
        </div>
        <div class="split-line"></div>
        <div class="right-side" :style="{}">
            <slot name="rightside"></slot>
        </div>
    </div>
  </template>
  
  <script>
  
  export default {
    name: 'LeftRightTemplate',
    props: {
        leftWidth: {
            type: Number,
            default: 200
        },
        containerBackGroundColor: {
            type: String,
            default: '#fff'
        },
        leftBackGroundColor: {
            type: String,
            default: '#fff'
        },
        rightBackGroundColor: {
            type: String,
            default: '#fff'
        },
        height: {
            type: String,
            default: '100%'
        }
    },
    computed: {
        // lwidth: {
        //   get() {
        //     return this.leftWidth
        //   },
        //   set(v) {
        //     return v
        //   }
        // }
    },
    data(){
      return {
        $pageDirty: false,
        lwidth: this.leftWidth
      }
    },
    created() { },
    mounted() {
        this.updateWidth()
    },
    methods: {
        updateWidth() {
            let resize= document.querySelector('.split-line')
            const _this = this
            resize.onmousedown = function(e) {
                // resize.style.background = "#818181"
                let startX = e.clientX
                // resize.left = resize.offsetLeft
                document.onmousemove = function(e) {
                    let endX = e.clientX
                    let moveLen = endX - startX
                    startX = endX
                    _this.lwidth += moveLen
                    console.log('_this.lwidth:', _this.lwidth);
                }
                document.onmouseup = function() {
                    document.onmousemove = null
                    document.onmouseup = null
                }
                return false
            }
        },
    },
  }
  </script>
  <style lang="scss" scoped>
  .left_right_container {
      display: flex;
      height: 100%;
      .right-side {
        flex: 1;
        overflow: hidden;
      }
      .split-line {
        width: 3px;
        height: 100%;
        background-color: #534e58;
        text-align: center;
        position: relative;
        font-size: 40px;
        &:hover {
            cursor: col-resize;
        }
      }
  }
</style>