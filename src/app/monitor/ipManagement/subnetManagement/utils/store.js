import Vue from "vue";

// 创建state对象，使用observable让state对象可响应
export const root = Vue.observable({ ifShowManualScanDialog: false });

export const mutations = {
  showManualScanDialog() {
    root.ifShowManualScanDialog = true;
  },
  hideManualScanDialog() {
    root.ifShowManualScanDialog = false;
  },
};
