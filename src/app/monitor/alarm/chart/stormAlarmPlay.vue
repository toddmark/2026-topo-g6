<template>
  <hite-dialog
    title="风暴播放"
    :visible.sync="dialogVisible"
    width="900px"
    @close="dialogVisible = false"
  >
    <div class="dialog-wrapper">123</div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="primary" @click="dialogVisible = false">确定</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
export default {
  name: "HportalStormAlarmPlay",

  data() {
    return {
      dialogVisible: false,
    };
  },

  mounted() {},

  methods: {
    showDialog() {
      this.dialogVisible = !this.dialogVisible;
    },
  },
};
</script>

<style lang="scss" scoped>
</style>
