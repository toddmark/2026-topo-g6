<template>
  <div>
    <!-- -->
    <discover-form
      ref="discoverForm"
      :plan="plan"
      :hideMap="hideMap"
      :disableMap="disableMap"
      @method-change="onMethodChange"
    ></discover-form>
  </div>
</template>

<script>
import discoveryService from "@/api/discovery/discover.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import samplingSelect from "@/app/components/sampling-select/index.vue";
export default {
  name: "HportalAdvanceMode",
  props: {
    plan: {},
    disableMap: {},
  },
  data() {
    return {
      hideMap: {
        samplingAppId: false,
      },
    };
  },

  mounted() {},

  methods: {
    onMethodChange(val) {
      if (val == "recursion") {
        this.discovery.plan.depthLimit = 3;
      }
    },
  },
};
</script>
