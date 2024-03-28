<template>
  <fragment class="range-params">
    <params v-bind="$attrs" v-model="calcValue[0]" style="width: 100%"></params>
    <params
      v-bind="$attrs"
      v-model="calcValue[1]"
      style="width: 100%; margin-left: 12px"
    ></params>
  </fragment>
</template>
<script>
import Params from "../../params";
import { splitString, joinArray } from "@/utils/index";

export default {
  name: "RangeParams",
  components: { Params },
  model: {
    prop: ["value"],
    event: ["input"],
  },
  props: {
    value: {},
  },
  data() {
    return {
      calcValue: [],
    };
  },
  watch: {
    value: {
      handler(val) {
        if (typeof val === "string") {
          this.calcValue = splitString({ data: val });
        }
      },
      immediate: true,
    },
    calcValue: {
      handler(val) {
        const value = joinArray({ data: val });
        this.$emit("input", value);
      },
      deep: true,
    },
  },
  methods: {},
};
</script>
<style lang="scss" scoped></style>
