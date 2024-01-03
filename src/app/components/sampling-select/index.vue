<template>
  <el-select v-model="currentValue" filterable placeholder="请选择" :disabled="disabled" class="sampling-select">
    <el-option v-for="item in items" :key="item.value" :label="item.label" :value="item.value">
      <!-- <span style="float: left">{{ item.label }}</span>
      <span style="float: right;">{{ item.description }}</span> -->
    </el-option>
  </el-select>
</template>

<script>
import appAccoutService from "@/api/systemSetting/account/appAccount.js";
export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {
    }
  },
  data() {
    return {
      currentValue: null,
      items: [],
      disabled: false,
    }
  },
  created() {
    appAccoutService.page({pageSize: 100, type: "sampling"}).then(res => {
      if (res.status == 200) {
        for(let row of res.data.rows){
          if(row.ip !=null && row.ip != "" && row.lastTime != null){
            this.items.push({value: row.appId, label: row.label, description: row.description});
          }
        }
        this.currentValue = this.items[0].value;
        if(this.items.length == 1){
          this.disabled = true;
        }
      } else {
        this.$error("查询失败", res);
      }
    })
  },
  methods: {
  },
  watch: {
    value: {
      handler(v) {
        this.currentValue = v;
      },
      immediate: true
    },
    currentValue: {
      handler(v) {
        this.$emit("change", v);
        if(this.items.length == 1){
          // this.$emit("atom", true);
        }
      },
    }
  }
}
</script>
<style lang="scss" scoped>
  .sampling-select {
    width: 100%;
  }
</style>