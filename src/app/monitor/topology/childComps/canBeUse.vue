<template>
  <div v-if="visible" class="topo-mask">
    <h1 class="info">暂无权限查看，请联系管理员</h1>
    <div class="bg"></div>
  </div>
</template>

<script>
import { isIpInSubNet } from '../g6Assets/utils';

export default {
  name: 'CanBeUse',

  data() {
    return {
      visible: false,
    };
  },

  mounted() {
  },

  methods: {
    checkIp(data, subnet) {
      if (!subnet || !subnet.length) {
        return false;
      }
      let result = true;
      subnet.forEach(netIp => {
        result = data.every(item => isIpInSubNet(item.ip, netIp));
        console.log(`☢️ ~ checkIp ~ result:`, result)
        if (!result) {
          this.visible = true;
        }
      });
      return result;
    }
  },
};
</script>
<style lang="scss" scoped>
.topo-mask {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  z-index: 999;
  .info {
    margin: 0;
    position: absolute;
    z-index: 1;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: var(--basic-font-color);
  }
  .bg {
    background: var(--basic-bg-color);
    opacity: 0.85;
    width: 100%;
    height: 100%;
  }
}
</style>
