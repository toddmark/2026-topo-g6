<template>
  <hite-select
    v-model="currentValue"
    filterable
    placeholder="请选择"
    :disabled="stateDisabled"
    :first="first"
    :options="items"
    class="sampling-select"
  >
  </hite-select>
</template>

<script>
import appAccoutService from "@/api/systemSetting/account/appAccount.js";
export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    disabled: {
      type: Boolean,
      value: undefined,
    },
    ifUseDefaultValue: {
      type: Boolean,
      default: true,
    },
    first: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      currentValue: null,
      items: [],
      stateDisabled: false,
    };
  },
  created() {
    this.querySamplings().then(() => {
      this.$emit("init-query");
    });
  },
  methods: {
    querySamplings() {
      return appAccoutService.page({ pageSize: 100, type: "sampling" }).then((res) => {
        if (res.status == 200) {
          for (let row of res.data.rows) {
            if (row.ip != null && row.ip != "" && row.lastTime != null) {
              this.items.push({
                value: row.appId,
                label: row.label,
                description: row.description,
              });
            }
          }

          if(!this.currentValue) {
            this.currentValue = this.items[0].value;
          }
          if (this.items.length == 1) {
            // this.stateDisabled = true;
          }
        } else {
          this.$error("查询失败", res);
        }
        if (this.disabled !== undefined) {
          this.stateDisabled = this.disabled;
        }
      });
    },
  },
  watch: {
    value: {
      handler(v) {
        // 如果没值，那么在nextTick里修改currentValue的值，这才会触发watcher
        if (this.ifUseDefaultValue && !v) {
          this.$nextTick(() => {
            this.currentValue = this.items[0]?.value;
          });
        }

        this.currentValue = v;
      },
      immediate: true,
    },
    currentValue: {
      handler(v) {
        const choose = this.items.filter(item => item.value === v);
        this.$emit("change", v, choose[0]);
        if (this.items.length == 1) {
          // this.$emit("atom", true);
        }
      },
    },
  },
};
</script>
<style lang="scss" scoped>
.sampling-select {
  width: 100%;
}
</style>
