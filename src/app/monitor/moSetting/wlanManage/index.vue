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
              @click="changeNav(item.key)"
            >
              {{ item.label }}
            </li>
          </ul>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <trap-setting v-if="'trap' === currType"></trap-setting>
        <syslog-setting v-else-if="'syslog' === currType"></syslog-setting>
      </div>
    </left-right-template>
  </div>
</template>

<script>
export default {
  name: "wlanManage",
  data() {
    return {
      currType: "overview",
      wlanOptions: [
        { key: "overview", label: "概览" },
        { key: "ac", label: "AC" },
        { key: "ap", label: "AP" },
        { key: "ssid", label: "SSID" },
        { key: "current-user", label: "当前用户" },
      ],
    };
  },
  components: {},
  mounted() {},
  methods: {
    changeNav(key) {
      this.currType = key;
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
