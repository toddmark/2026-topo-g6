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
import { querySamplingList } from "./utils/request";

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
    async querySamplings() {
      const { success, list, message } = await querySamplingList();

      if (this.disabled !== undefined) {
        this.stateDisabled = this.disabled;
      }

      if (!success) {
        return this.$error(message);
      }

      this.items = list;

      if (!this.currentValue && this.items[0]) {
        this.currentValue = this.items[0].value;
      }

      if (this.items.length == 1) {
        // this.stateDisabled = true;
      }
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
