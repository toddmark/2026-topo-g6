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
              <el-input v-model="form.nodeName"></el-input>
            </el-form-item>
            <el-form-item label="显示下标">
              <el-switch
                v-model="form.subText"
                active-color="#13ce66"
                inactive-color="#ff4949"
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
                  <el-radio-group v-model="form.imgUrl">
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
                    <el-radio label="/static/images/topo/topo-editor/三旺-工业交换机.svg">
                      <img src="/static/images/topo/topo-editor/三旺-工业交换机.svg" />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/三旺-交换机.svg">
                      <img src="/static/images/topo/topo-editor/三旺-交换机.svg" />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/东土-工业交换机.svg">
                      <img src="/static/images/topo/topo-editor/东土-工业交换机.svg" />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/东土-交换机.svg">
                      <img src="/static/images/topo/topo-editor/东土-交换机.svg" />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/思科交换机.svg">
                      <img src="/static/images/topo/topo-editor/思科交换机.svg" />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/思科工业交换机.svg">
                      <img src="/static/images/topo/topo-editor/思科工业交换机.svg" />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/摩莎-工业交换机.svg">
                      <img src="/static/images/topo/topo-editor/摩莎-工业交换机.svg" />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/摩莎交换机.svg">
                      <img src="/static/images/topo/topo-editor/摩莎交换机.svg" />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/海思科工业交换机.svg">
                      <img src="/static/images/topo/topo-editor/海思科工业交换机.svg" />
                    </el-radio>
                    <el-radio label="/static/images/topo/topo-editor/海思科-交换机.svg">
                      <img src="/static/images/topo/topo-editor/海思科-交换机.svg" />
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
        nodeName: "",
        imgUrl: "",
        subText: "",
      },
    };
  },

  mounted() {},

  methods: {
    toggleVisible(item) {
      if (typeof item === "boolean") {
        this.drawer = item;
      } else {
        this.drawer = !this.drawer;
      }
      if (item) {
        this.nodeInfo = item;
        this.form = {
          nodeName: item.label,
          imgUrl: item.img,
        };
      }
      if (this.drawer === false) {
        this.$emit("updateItem", this.form);
      }
    },
    handleChange(val) {},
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
