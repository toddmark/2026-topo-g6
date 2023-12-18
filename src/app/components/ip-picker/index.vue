<template>
  <el-row>
    <hite-ip v-model="value"></hite-ip>
    <i v-if="readonly != true" class="iconfont" style="font-size: 16px; color: #39ADFF;" @click="openSelect">&#xe693;</i>
  </el-row>
</template>

<script>
import resourceService from '@/api/cmdb/resourceService.js';

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {
    },
    readonly: {
    }
  },
  data() {
    return {
      select: {
        visible: false,
        config: {},
        page: [],
        item: null
      },
    }
  },
  created() {
  },
  methods: {
    openSelect() { },

    loadPage(config) {
      let model = JSON.parse(JSON.stringify(config));
      let filters = [this.__newFilter("metaClass", "N_I", "Link,SubNet"), this.__newFilter("ip", "IS_NN", ""), this.__newFilter("ip", "NE", "")];
      model.filters = this.__andFilters(model.filters, filters);

      resourceService.page(model).then(res => {
        if (res.status == 200) {
          this.select.page = res.data.rows;
          this.select.config.total = res.data.total;
        } else {
          this.$error("读取失败", res.message);
        }
      })
    },
    watch: {
    }
  }
}
</script>