<template>
  <div class="right-attr-box">
    <el-drawer
      custom-class="right-drawer"
      size="300"
      :visible.sync="drawer"
      direction="rtl"
      @close="close"
    >
      <el-collapse
        class="collapse"
        v-model="activeNames"
        @change="handleChange"
      >
        <el-collapse-item title="基本信息" name="1">
          <el-form ref="form" :model="form" label-width="80px">
            <el-form-item label="节点名称">
              <el-input v-model="form.nodeName"></el-input>
            </el-form-item>
            <el-form-item label="节点图片">
              <el-radio-group v-model="form.imgUrl">
                <el-radio label="/static/images/topo/topo-editor/交换机.svg">
                  交换机
                  <img src="/static/images/topo/topo-editor/交换机.svg" />
                </el-radio>
                <el-radio label="/static/images/topo/topo-editor/linux.svg">
                  服务器
                  <img src="/static/images/topo/topo-editor/linux.svg" />
                </el-radio>
                <el-radio label="/static/images/topo/topo-editor/摄像头.svg">
                  摄像头
                  <img src="/static/images/topo/topo-editor/摄像头.svg" />
                </el-radio>
                <el-radio label="/static/images/topo/topo-editor/路由器.svg">
                  路由器
                  <img src="/static/images/topo/topo-editor/路由器.svg" />
                </el-radio>
                <el-radio label="/static/images/topo/topo-editor/PLC.svg">
                  PLC
                  <img src="/static/images/topo/topo-editor/PLC.svg" />
                </el-radio>
                <el-radio label="/static/images/topo/topo-editor/防火墙.svg">
                  防火墙
                  <img src="/static/images/topo/topo-editor/防火墙.svg" />
                </el-radio>
                <el-radio label="/static/images/topo/topo-editor/集群.svg">
                  集群
                  <img src="/static/images/topo/topo-editor/集群.svg" />
                </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-form>
        </el-collapse-item>
        <el-collapse-item title="资源信息" name="2">
          is comming...
        </el-collapse-item>
        <el-collapse-item title="TIP信息" name="3">
          is comming...
        </el-collapse-item>
        <el-collapse-item title="右键菜单信息" name="4">
          is comming...
        </el-collapse-item>
      </el-collapse>
    </el-drawer>
  </div>
</template>

<script>
export default {
  name: "RightAttrBoxIndex",

  data() {
    return {
      drawer: false,
      nodeInfo: null,
      activeNames: ["1", "2", "3", "4"],
      form: {
        nodeName: "",
        imgUrl: "",
      },
    };
  },

  mounted() {},

  methods: {
    toggleVisible(item) {
      this.drawer = !this.drawer;
      if (item) {
        this.nodeInfo = item;
      }
    },
    handleChange(val) {},
    close() {
      this.$emit("updateItem", this.form);
    },
  },
};
</script>

<style lang="scss" scope>
.right-attr-box {
  .el-drawer__header {
    display: none;
  }
  .collapse {
    width: 300px;
    .el-collapse-item__header,
    .el-collapse-item__content {
      padding: 20px;
    }
  }
}
</style>
