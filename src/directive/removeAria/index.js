import removeAria from "./removeAria";

const install = function (Vue) {
  Vue.directive("hite-remove-aria", removeAria);
};

if (window.Vue) {
  window["hite-remove-aria"] = removeAria;
  Vue.use(install); // eslint-disable-line
}

removeAria.install = install;
export default removeAria;
