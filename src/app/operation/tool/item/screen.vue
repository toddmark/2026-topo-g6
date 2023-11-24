<template>
  <div style="background-color: rgba(23, 23, 23, 1); height: 250px; width: 100%; overflow:auto;">
    <span style="overflow-wrap: break-word; color: rgba(255, 255, 255, 1);
                    font-size: 14px; font-family: PingFang SC-Regular; font-weight: NaN; 
                    text-align: left; line-height: 22px;" v-html="html"></span>
    <div id="message_end" style="height: 1px;"></div>
  </div>
</template>

<script>
export default {
  props:{
    lines: {
      type: Array
    }
  },
  data() {
    return {
    }
  },
  watch: {
  },
  created() {
  },
  computed: {
    html(){
      return "";
    }
  },
};
</script>

<style lang="scss"></style>