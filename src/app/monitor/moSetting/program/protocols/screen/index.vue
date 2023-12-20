<template>
  <div style="background-color: #21242C; height: 250px; width: 100%; overflow:auto; border-radius: 4px; padding: 16px;">
    <span style="overflow-wrap: break-word; color: rgba(255, 255, 255, 1);
                    font-size: 14px; font-family: PingFang SC-Regular; font-weight: NaN; 
                    text-align: left; line-height: 22px;" v-html="html"></span>
    <div id="message_end" style="height: 1px;"></div>
  </div>
</template>

<script>
export default {
  props: {
    messages: {
      type: Array
    }
  },
  data() {
    return {
      html: ""
    }
  },
  watch: {
    messages: {
      handler(val) {
        if (val != null && val.length > 0) {
          let html = "";
          for (let line of val) {
            html = html + '<span style="margin: 16px 0 0 16px;">' + line + "</span><br/>";
          }
          this.html = html;
        }
        this.$nextTick(() => {
          var end = document.getElementById('message_end')
          end.scrollIntoView();
        });
      },
      immediate: true,
    }
  },
  created() {
  },
  computed: {
  },
};
</script>

<style lang="scss"></style>