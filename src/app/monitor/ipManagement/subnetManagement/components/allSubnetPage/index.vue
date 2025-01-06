<template>
  <div class="all-subnet-page">
    <subnet-c-list
      :node="null"
      :ifOpenAutoScan="false"
      ref="subnetCList"
      @updateProgress="reload"
    />
  </div>
</template>

<script>
import { getQueryPage } from "../../utils/request";
import SubnetCList from "../subnetCList/index.vue";
export default {
  name: "allSubnetPage",
  components: {
    SubnetCList,
  },
  data() {
    return {
      key: "",
    };
  },
  mounted() {},
  methods: {
    reload() {
      this.$refs.subnetCList.reload();
    },
  },
};
</script>

<style lang="scss" scoped>
.all-subnet-page {
  height: 100%;
}
</style>
