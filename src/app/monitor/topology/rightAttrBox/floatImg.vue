<template>
  <div>
    <el-form label-position="left" ref="form" :model="form" label-width="80px">
      <hite-collapse class="collapse">
        <hite-collapse-item title="基本信息" name="1">
          <el-form-item label="素材名称">
            <el-input
              readonly
              @blur="updateNodeInfo"
              v-model="form.label"
            ></el-input>
          </el-form-item>
          <el-form-item label="图片大小">
            <el-slider
              v-model="form.width"
              @change="updateNodeInfo"
              :min="50"
              :max="2000"
            ></el-slider>
          </el-form-item>
          <el-form-item label="节点坐标">
            <div class="pos-input">
              <span class="label">X</span>
              <el-input-number
                v-model="form.x"
                @change="updateNodeInfo"
                label="描述文字"
                :controls="false"
                size="mini"
              ></el-input-number>
            </div>
            <div class="pos-input">
              <span class="label">Y</span>
              <el-input-number
                v-model="form.y"
                @change="updateNodeInfo"
                label="描述文字"
                :controls="false"
                size="mini"
              ></el-input-number>
            </div>
          </el-form-item>
          <el-form-item label="锁定位置">
            <el-switch
              v-model="form.isLock"
              active-color="#13ce66"
              inactive-color="#ff4949"
              :active-value="true"
              :inactive-value="false"
              @change="updateNodeInfo"
            >
            </el-switch>
          </el-form-item>
        </hite-collapse-item>
      </hite-collapse>
    </el-form>
  </div>
</template>

<script>
export default {
  name: "HportalFloatImg",
  props: ["scale"],
  data() {
    return {
      form: {
        width: 0,
        height: 0,
        x: 0,
        y: 0,
        isLock: true,
      },
    };
  },

  mounted() {},

  methods: {
    updateForm(item) {
      if (item) {
        this.form = { ...item, x: parseInt(item.x), y: parseInt(item.y) };
      } else {
        console.error(new Error("检测到 updateForm 方法 item 类型错误"));
      }
    },
    updateNodeInfo() {
      if (this.form.width) {
        this.form.height = this.form.width / this.scale;
      }
      this.$emit("updateNodeInfo", this.form);
    },
  },
};
</script>

<style lang="scss" scoped>
.pos-input {
  ::v-deep .el-input-number--mini {
    width: 85px;
  }
}
</style>
