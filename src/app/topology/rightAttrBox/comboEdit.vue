<template>
  <el-form label-position="left" ref="form" :model="form" label-width="80px">
    <el-collapse class="collapse" v-model="name">
      <el-collapse-item title="基本信息" name="1">
        <el-form-item label="节点名称">
          <el-input @blur="updateNodeInfo" v-model="form.label"></el-input>
        </el-form-item>
        <el-form-item label="显示下标">
          <el-switch
            v-model="form.showLabel"
            active-color="#13ce66"
            inactive-color="#ff4949"
            :active-value="true"
            :inactive-value="false"
            @change="updateNodeInfo"
          >
          </el-switch>
        </el-form-item>
        <el-form-item label="形式"> </el-form-item>
        <el-form-item label="颜色"> </el-form-item>
        <el-form-item label="节点坐标"> </el-form-item>
      </el-collapse-item>
      <el-collapse-item title="资源信息" name="2"> </el-collapse-item>
    </el-collapse>
  </el-form>
</template>

<script>
export default {
  name: "ComboEdit",

  data() {
    return {
      name: ["1", "2", "3", "4"],
      form: { label: "" },
    };
  },

  mounted() {},

  methods: {
    updateForm(item) {
      if (item) {
        // this.nodeInfo = item;
        this.form = {
          ...item,
          x: parseInt(item.x),
          y: parseInt(item.y),
        };
      } else {
        console.error(new Error("检测到 updateForm 方法 item 类型错误"));
      }
    },
    updateNodeInfo() {
      if (this.form.width) {
        this.form.height = this.form.width;
      }
      this.$emit("updateNodeInfo", this.form);
    },
  },
};
</script>

<style lang="sass" scoped>
</style>
