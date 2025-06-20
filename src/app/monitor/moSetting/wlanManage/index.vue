<template>
  <div class="container wlan-manage-container">
    <left-right-template :leftWidth="260" height="100%" :noresize="true">
      <div class="leftsideBody" slot="leftside">
        <div class="left-flexible-wrapper">
          <ul class="hite-ul">
            <li
              v-for="item in wlanOptions"
              :class="['usual-li', { active: item.key === currType }]"
              :key="item.key"
              data-did="trap"
              @click="changeNav(item)"
            >
              {{ item.label }}
            </li>
          </ul>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <component :is="currComponent" />
      </div>
    </left-right-template>
  </div>
</template>

<script>
import AC from "./AC/index.vue";
import AP from "./AP/index.vue";
import Current from "./Current/index.vue";
import SSID from "./SSID/index.vue";
import Overview from "./overview/index.vue";

export default {
  name: "wlanManage",
  data() {
    return {
      currType: "overview",
      currComponent: Overview,
      wlanOptions: [
        { key: "overview", label: "概览", component: Overview },
        { key: "ac", label: "AC", component: AC },
        { key: "ap", label: "AP", component: AP },
        { key: "ssid", label: "SSID", component: SSID },
        { key: "current-user", label: "当前用户", component: Current },
      ],
    };
  },
  components: {},
  mounted() {},
  methods: {
    changeNav(item) {
      this.currType = item.key;
      this.currComponent = item.component;
    },
  },
};
</script>

<style lang="scss" scoped>
.wlan-manage-container {
  .rightsideBody {
    padding: 0;
  }
}
</style>
