<template>
  <div>
    <!-- -->
    <discover-form ref="discoverForm" :plan="plan" :hideMap="hideMap" :disableMap="disableMap" :props="formProps"
      @method-change="onMethodChange">
      <div slot="formItem">
        <hite-form-item label="发现模式" key="label">
          <hite-radio-group value="advance" :options="[
            { label: '快速发现', value: 'quick' },
            { label: '高级发现', value: 'advance' },
          ]" @change="changeMode" />
        </hite-form-item>
      </div>
    </discover-form>
  </div>
</template>

<script>
import discoveryService from "@/api/discovery/discover.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import planService from "@/api/discovery/planService";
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
      hasIpLicense:false,
      formProps: {
        method: {
          ignore: ["refresh"],
        },
      },
    };
  },
  created() {
    this.fetchIpLicense();
  },
  methods: {
    onMethodChange(val) {
      if (val == "recursion") {
        this.plan.depthLimit = 3;
      }
    },

    changeMode(e) {
      this.$emit("changeMode", e);
    },
    fetchIpLicense() {
      planService.hasIpLicense()
        .then((res) => {
          this.hasIpLicense = res.status === 200 ? res.data : false;
          // 没有ip认证数量，排除ip设备
          if (!this.hasIpLicense) {
            if (!this.plan.excludeMetaClasses) {
              this.$set(this.plan, 'excludeMetaClasses', []);
            }
            this.plan.excludeMetaClasses.push("ipDevice");
          }
        })
        .catch(() => {
          // 失败默认排除ip设备
          if (!this.plan.excludeMetaClasses) {
            this.$set(this.plan, 'excludeMetaClasses', []);
          }
          this.plan.excludeMetaClasses.push("ipDevice");
        });
    },
  },
};
</script>
