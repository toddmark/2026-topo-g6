import elTooltipFullscreen from './elTooltipFullscreen'

const install = function(Vue) {
  Vue.directive('el-tooltip-fullscreen', elTooltipFullscreen)
}

if (window.Vue) {
  window.elTooltipFullscreen = elTooltipFullscreen
  Vue.use(install); // eslint-disable-line
}

elTooltipFullscreen.install = install
export default elTooltipFullscreen
