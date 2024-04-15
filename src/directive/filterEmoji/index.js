import filterEmoji from "./filterEmoji";

const install = function (Vue) {
  Vue.directive("hite-filter-emoji", filterEmoji);
};

if (window.Vue) {
  window["hite-filter-emoji"] = filterEmoji;
  Vue.use(install); // eslint-disable-line
}

filterEmoji.install = install;
export default filterEmoji;
