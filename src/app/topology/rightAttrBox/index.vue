<template>
  <transition name="panel-right">
    <div v-if="drawer" class="right-attr-box">
      <el-collapse
        class="collapse"
        v-model="activeNames"
        @change="handleChange"
      >
        <el-collapse-item title="基本信息" name="1">
          <el-form
            label-position="left"
            ref="form"
            :model="form"
            label-width="80px"
          >
            <el-form-item label="节点名称">
              <el-input @blur="updateNodeInfo" v-model="form.label"></el-input>
            </el-form-item>
            <el-form-item label="显示下标">
              <el-switch
                v-model="form.showLabel"
                active-color="#13ce66"
                inactive-color="#ff4949"
                @change="updateNodeInfo"
              >
              </el-switch>
            </el-form-item>
            <el-form-item label="节点图片">
              <el-popover
                placement="right-start"
                trigger="click"
                width="500"
                popper-class="imgUrl-group"
              >
                <template>
                  <el-radio-group v-model="form.img" @input="updateNodeInfo">
                    <el-radio
                      label="/static/images/topo/topo-editor/商业交换机.svg"
                    >
                      <img
                        src="/static/images/topo/topo-editor/商业交换机.svg"
                      />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/linux.svg">
                      <img src="/static/images/topo/topo-editor/linux.svg" />
                    </el-radio>
                    <el-radio
                      label="/static/images/topo/topo-editor/摄像头.svg"
                    >
                      <img src="/static/images/topo/topo-editor/摄像头.svg" />
                    </el-radio>
                    <el-radio
                      label="/static/images/topo/topo-editor/路由器.svg"
                    >
                      <img src="/static/images/topo/topo-editor/路由器.svg" />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/PLC.svg">
                      <img src="/static/images/topo/topo-editor/PLC.svg" />
                    </el-radio>
                    <el-radio
                      label="/static/images/topo/topo-editor/防火墙.svg"
                    >
                      <img src="/static/images/topo/topo-editor/防火墙.svg" />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/集群.svg">
                      <img src="/static/images/topo/topo-editor/集群.svg" />
                    </el-radio>
                    <el-radio
                      label="/static/images/topo/topo-editor/三旺-工业交换机.svg"
                    >
                      <img
                        src="/static/images/topo/topo-editor/三旺-工业交换机.svg"
                      />
                    </el-radio>
                    <el-radio
                      label="/static/images/topo/topo-editor/三旺-交换机.svg"
                    >
                      <img
                        src="/static/images/topo/topo-editor/三旺-交换机.svg"
                      />
                    </el-radio>
                    <el-radio
                      label="/static/images/topo/topo-editor/东土-工业交换机.svg"
                    >
                      <img
                        src="/static/images/topo/topo-editor/东土-工业交换机.svg"
                      />
                    </el-radio>
                    <el-radio
                      label="/static/images/topo/topo-editor/东土-交换机.svg"
                    >
                      <img
                        src="/static/images/topo/topo-editor/东土-交换机.svg"
                      />
                    </el-radio>
                    <el-radio
                      label="/static/images/topo/topo-editor/思科交换机.svg"
                    >
                      <img
                        src="/static/images/topo/topo-editor/思科交换机.svg"
                      />
                    </el-radio>
                    <el-radio
                      label="/static/images/topo/topo-editor/思科工业交换机.svg"
                    >
                      <img
                        src="/static/images/topo/topo-editor/思科工业交换机.svg"
                      />
                    </el-radio>
                    <el-radio
                      label="/static/images/topo/topo-editor/摩莎-工业交换机.svg"
                    >
                      <img
                        src="/static/images/topo/topo-editor/摩莎-工业交换机.svg"
                      />
                    </el-radio>
                    <el-radio
                      label="/static/images/topo/topo-editor/摩莎交换机.svg"
                    >
                      <img
                        src="/static/images/topo/topo-editor/摩莎交换机.svg"
                      />
                    </el-radio>
                    <el-radio
                      label="/static/images/topo/topo-editor/海思科工业交换机.svg"
                    >
                      <img
                        src="/static/images/topo/topo-editor/海思科工业交换机.svg"
                      />
                    </el-radio>
                    <el-radio
                      label="/static/images/topo/topo-editor/海思科-交换机.svg"
                    >
                      <img
                        src="/static/images/topo/topo-editor/海思科-交换机.svg"
                      />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/5093.svg">
                      <img src="/static/images/topo/topo-editor/5093.svg" />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/5094.svg">
                      <img src="/static/images/topo/topo-editor/5094.svg" />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/5096.svg">
                      <img src="/static/images/topo/topo-editor/5096.svg" />
                    </el-radio>
                  </el-radio-group>
                </template>
                <el-button slot="reference">选择图片</el-button>
              </el-popover>
            </el-form-item>
            <el-form-item label="图片大小">
              <el-slider
                v-model="form.width"
                @change="updateNodeInfo"
              ></el-slider>
            </el-form-item>
            <el-form-item label="节点坐标">
              <el-input-number
                v-model="form.x"
                @change="updateNodeInfo"
                label="描述文字"
              ></el-input-number>
              <el-input-number
                v-model="form.y"
                @change="updateNodeInfo"
                label="描述文字"
              ></el-input-number>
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
    </div>
  </transition>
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
        label: "",
        img: "",
        showLabel: "",
        width: "",
        height: "",
        x: "",
        y: "",
      },
    };
  },

  mounted() {},

  methods: {
    toggleVisible(item) {
      if (typeof item === "boolean") {
        this.drawer = item;
      } else {
        this.drawer = true;
        if (item) {
          this.nodeInfo = item;
          this.form = {
            ...item,
          };
        } else {
          console.error(new Error("检测到 toggleVisible 方法 item 类型错误"));
        }
      }
    },
    handleChange(val) {},
    updateNodeInfo() {
      if (this.form.width) {
        this.form.height = this.form.width;
      }
      this.$emit("updateNodeInfo", this.form);
    },
  },
};
</script>

<style lang="scss" scope>
.panel-right-enter-active,
.panel-right-leave-active {
  transition: all 0.3s;
}
.panel-right-enter,
.panel-right-leave-to {
  translate: 300px;
}
.panel-right-enter-to,
.panel-right-leave {
  translate: 0;
}
.right-attr-box {
  position: absolute;
  top: 0;
  right: 0;
  height: 100vh;
  background: var(--main-content-bg-color);
  border-left: 1px solid var(--leftside-body-border-color);
  .el-drawer__header {
    display: none;
  }
  .collapse {
    width: 300px;
    border-top: 1px solid var(--leftside-body-border-color);
    border-bottom: 1px solid var(--leftside-body-border-color);
    .el-collapse-item__header,
    .el-collapse-item__content {
      padding-left: 20px;
      padding-right: 20px;
    }
    .el-collapse-item__header,
    .el-collapse-item__wrap {
      background: var(--main-content-bg-color);
      color: var(--text-color);
    }

    .el-collapse-item__header {
      height: 40px;
      font-size: 14px;
      font-weight: bold;
      border-bottom: 1px solid var(--leftside-body-border-color);
    }
    .el-collapse-item__wrap {
      border-bottom: 1px solid var(--leftside-body-border-color);
    }
    .el-form-item--mini.el-form-item {
      margin-bottom: 15px;
    }
  }
}
</style>
<style lang="scss">
.imgUrl-group {
  img {
    width: 50px;
  }
  .el-radio {
    position: relative;
    width: 80px;
    height: 80px;
    margin: 8px;
  }
  .el-radio__input {
    position: absolute;
    bottom: 0;
    left: 20px;
  }
  .el-radio__label {
    position: absolute;
    text-align: center;
    padding-left: 0;
    span {
      position: absolute;
      bottom: -10px;
      width: 100%;
      text-align: center;
    }
    img {
    }
  }
}
</style>
