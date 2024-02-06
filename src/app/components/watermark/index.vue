<template></template>
<script>
export default {
  props: {
    //显示的水印文本
    inputText: {
      type: String,
      default: '水印'
    }
  },
  mounted() {
    //确认DOM渲染后再执行
    this.$nextTick(() => {
      //创建水印节点
      this.init()
    })
  },
  methods: {
    init() {
      let canvas = document.createElement('canvas')
      canvas.id = 'canvas'
      canvas.width = 580 //单个水印的宽高
      canvas.height = 550
      let ctx = canvas.getContext('2d')
      ctx.font = 'normal 34px Microsoft YaHei' //设置样式
      ctx.fillStyle = 'rgb(0, 0, 0, 0.1)' //水印字体颜色
      ctx.rotate(-40.51 / 180 * Math.PI) //水印偏转角度
      ctx.fillText(this.inputText, -300, 450)
      let src = canvas.toDataURL('image/png')

      let maskDiv = document.createElement('div')
      maskDiv.style.position = 'absolute'
      maskDiv.style.zIndex = '9999'
      maskDiv.id = '_waterMark'
      maskDiv.style.top = '0'
      maskDiv.style.left = '0'
      maskDiv.style.width = '100%'
      maskDiv.style.height = '100%'
      maskDiv.style.pointerEvents = 'none'
      maskDiv.style.backgroundImage = 'URL(' + src + ')'
      this.$el.parentNode.appendChild(maskDiv)
    }
  }
}
</script>
