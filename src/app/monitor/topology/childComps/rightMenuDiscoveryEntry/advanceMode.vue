<template>
  <div>
    <!-- -->
    <discover-form
      ref="discoverForm"
      :plan="plan"
      :hideMap="hideMap"
      :disableMap="disableMap"
      @method-change="onMethodChange"
    >
      <div slot="formItem">
        <hite-form-item label="发现模式" key="label">
          <hite-radio-group
            value="advance"
            :options="[
              { label: '快速发现', value: 'quick' },
              { label: '高级发现', value: 'advance' },
            ]"
            @change="changeMode"
          />
        </hite-form-item>
      </div>
    </discover-form>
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

    changeMode(e) {
      this.$emit("changeMode", e);
    },
  },
};
</script>
