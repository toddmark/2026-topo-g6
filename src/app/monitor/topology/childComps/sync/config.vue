<template>
  <hite-dialog title="同步设置" :visible.sync="visible" width="60%">
    <Sync v-if="this.data != null" v-model="data" />
    <span slot="footer" class="dialog-footer">
      <hite-button @click="closeSync">关闭</hite-button>
      <hite-button type="primary" @click="confirmSync">确定</hite-button>
    </span>
  </hite-dialog>
</template>

<script>
import Sync from "./sync.vue";
export default {
  name: "TopoSyncSet",
  model: {
    prop: ["value"],
    event: ["change"],
  },
  components: {
    Sync,
  },
  props:{
    value:{}
  },
  data() {
    return {
      data: null,
      visible: false,
    };
  },
  mounted() {},
  watch:{
    visible(val){
      if(val){
        this.data = JSON.parse(JSON.stringify(this.value));
      }
    }
  },
  methods: {
    confirmSync(){
      this.$emit("change", this.data);
      this.closeSync();
    },
    closeSync(){
      this.visible = false;
      this.data = null;
    },
  },
};
</script>

<style lang="scss" scoped>
</style>
