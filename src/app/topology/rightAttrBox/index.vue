<template>
  <transition name="panel-right">
    <div v-if="drawer" class="right-attr-box">
      <el-form
        label-position="left"
        ref="form"
        :model="form"
        label-width="80px"
      >
        <el-collapse
          class="collapse"
          v-model="activeNames"
          @change="handleChange"
        >
          <el-collapse-item title="基本信息" name="1">
            <el-form-item label="节点名称">
              <el-input @blur="updateNodeInfo" v-model="form.label"></el-input>
            </el-form-item>
            <el-form-item label="显示下标">
              <el-switch
                v-model="form.showLabel"
                active-color="#13ce66"
                inactive-color="#ff4949"
                :active-value="'1'"
                :inactive-value="'2'"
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
                :min="50"
                :max="200"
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
          </el-collapse-item>
          <el-collapse-item title="资源信息" name="2">
            <el-form-item label="关联资源">
              <el-input v-model="form.resourceId" @change="updateNodeInfo" />
            </el-form-item>
            <el-form-item label="显示光圈">
              <el-switch
                v-model="form.showHalo"
                active-color="#13ce66"
                inactive-color="#ff4949"
                :active-value="'1'"
                :inactive-value="'2'"
                @change="showHaloChange"
              >
              </el-switch>
            </el-form-item>
            <el-form-item label="性能指标">
              <el-input v-model="form.resourceClass" @change="updateNodeInfo" />
            </el-form-item>
            <el-form-item label="阈值范围">
              <el-slider
                v-model="form.config.valueRange"
                range
                show-stops
                :max="10"
              >
              </el-slider>
            </el-form-item>
          </el-collapse-item>
          <el-collapse-item title="TIP信息" name="3">
            <el-checkbox-group
              v-model="form.config.tipInfo"
              @change="updateNodeInfo"
            >
              <el-checkbox label="资源名称"></el-checkbox>
              <el-checkbox label="IP"></el-checkbox>
              <br />
              <el-checkbox label="资源类型"></el-checkbox>
              <el-checkbox label="型号/操作系统"></el-checkbox>
              <br />
              <el-checkbox label="总CPU"></el-checkbox>
              <el-checkbox label="总内存"></el-checkbox>
              <br />
              <el-checkbox label="通断状态"></el-checkbox>
              <el-checkbox label="端口状态"></el-checkbox>
              <br />
              <el-checkbox label="持续运行时间"></el-checkbox>
            </el-checkbox-group>
          </el-collapse-item>
          <el-collapse-item title="右键菜单信息" name="4">
            <el-checkbox-group
              v-model="form.config.contextMenuInfo"
              @change="updateNodeInfo"
            >
              <el-checkbox label="仪表盘"></el-checkbox>
              <el-checkbox label="实时告警"></el-checkbox>
              <br />
              <el-checkbox label="Ping"></el-checkbox>
            </el-checkbox-group>
          </el-collapse-item>
        </el-collapse>
      </el-form>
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
        showHalo: "",
        resourceId: "",
        resourceClass: "",
        config: {
          valueRange: "",
          tipInfo: [],
          contextMenuInfo: [],
        },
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
        this.updateForm(item);
      }
    },
    handleChange(val) {},
    updateForm(item) {
      if (item) {
        this.nodeInfo = item;
        this.form = {
          ...item,
        };
        if (!this.form.config.tipInfo) {
          this.form.config.tipInfo = [];
        }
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
    showHaloChange(val) {
      console.log("🚀 ~ showHaloChange ~ val:", val);
      this.updateNodeInfo();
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
      padding: 10px 20px;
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
.pos-input {
  display: inline-block;
  position: relative;
  width: 86px;
  .label {
    position: absolute;
    top: 0;
    left: 10px;
    color: var(--text-color);
    z-index: 1;
  }
}
</style>
