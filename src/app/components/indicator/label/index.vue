<template>
  <fragment>
    <hite-link :border="true" @click="handleClickLabel">{{ label }}</hite-link>
    <hite-dialog
      class="indicator-label-dialog common-dialog"
      title="指标详情"
      :visible.sync="showIndicatorDialog"
      width="1100px"
      @close="showIndicatorDialog = false"
    >
      <div class="dialog-wrapper">
        <Detail v-if="showIndicatorDialog" :params="params" />
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="showIndicatorDialog = false">确定</hite-button>
      </div>
    </hite-dialog>
  </fragment>
</template>
<script>
import Detail from "./detail.vue";

export default {
  name: "IndicatorLabel",
  components: { Detail },
  props: {
    label: {
      type: String,
      default: "",
    },
    params: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      showIndicatorDialog: false,
    };
  },
  methods: {
    handleClickLabel() {
      const { params } = this;
      const ableToMetricsPage = this.$hasPermission("monitor:metrics:view");

      if (ableToMetricsPage) {
        this.$toPage({
          name: "metricsDetail",
          params,
        });
      } else {
        this.showIndicatorDialog = true;
      }
    },
  },
};
</script>

<style lang="scss">
.indicator-label-dialog {
  .dialog-wrapper {
    padding: 8px;
  }
}
</style>
