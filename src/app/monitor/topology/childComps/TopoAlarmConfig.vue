<template>
  <div>
    <!-- -->
    <hite-dialog
      title="拓扑告警设置"
      :visible.sync="dialogVisible"
      width="50%"
      @close="dialogVisible = false"
    >
      <hite-form inline>
        <el-row>
          <el-col :span="12">
            <hite-form-item label="标题">
              <hite-input />
            </hite-form-item>
          </el-col>
          <el-col :span="12">
            <hite-form-item label="告警等级">
              <hite-input />
            </hite-form-item>
          </el-col>
          <el-col :span="12">
            <hite-form-item label="告警类型">
              <hite-input />
            </hite-form-item>
          </el-col>
          <el-col :span="12">
            <hite-form-item label="告警时间">
              当前/历史
            </hite-form-item>
          </el-col>
        </el-row>
      </hite-form>
      <span slot="footer" class="dialog-footer">
        <hite-button @click="dialogVisible = false" type="plain"
          >取消</hite-button
        >
        <hite-button @click="confirm">确认</hite-button>
      </span>
    </hite-dialog>
  </div>
</template>

<script>
export default {
  name: "TopoAlarmConfig",

  data() {
    return {
      dialogVisible: false,
      forms: [],
    };
  },

  mounted() {},

  methods: {
    confirm() {},
  },
};
</script>
