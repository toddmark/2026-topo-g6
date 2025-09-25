import drag from "./src/directive";

const install = function (Vue) {
  Vue.directive("hite-keep-size", drag);
};

if (window.Vue) {
  window["hite-keep-size"] = drag;
  Vue.use(install); // eslint-disable-line
}

drag.install = install;
export default drag;
