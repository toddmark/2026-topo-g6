<template>
  <el-form
    class="node-edit-form"
    label-position="left"
    ref="form"
    :model="form"
    label-width="80px"
  >
    <el-collapse class="collapse" @change="handleChange" v-model="name">
      <el-collapse-item title="基本信息" name="1">
        <el-form-item label="图元名称">
          <el-input
            :maxlength="50"
            @blur="updateNodeInfo"
            v-model="form.label"
          ></el-input>
        </el-form-item>
        <el-form-item label="图元下标">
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
        <el-form-item label="图元logo">
          <img-setting
            :auto-commit="true"
            @change="updateNodeInfo"
            ref="imgSetting"
            v-model="form.img"
            :wh="50"
            :category="form.resourceClass"
            :popoverWidth="290"
          >
          </img-setting>
        </el-form-item>
        <el-form-item label="图元尺寸">
          <el-slider
            v-model="form.width"
            @change="updateNodeInfo"
            :min="50"
            :max="200"
          ></el-slider>
        </el-form-item>
        <el-form-item label="图元位置">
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
      <fragment v-if="!form.config.isSubgraph">
        <el-collapse-item title="资源信息" name="2">
          <el-form-item label="关联资源">
            <resource-picker
              v-model="form.resourceId"
              @change="resourceChange"
              @confirm="resourceConfirm"
              meta="Resource"
              ignore="Subnet,Link"
            ></resource-picker>
          </el-form-item>
          <el-form-item v-if="form.resourceId" label="光圈设置">
            <el-switch
              v-model="form.showHalo"
              active-color="#13ce66"
              inactive-color="#ff4949"
              :active-value="true"
              :inactive-value="false"
              @change="showHaloChange"
            >
            </el-switch>
          </el-form-item>
          <el-form-item
            v-if="form.resourceId && form.showHalo"
            label="性能指标"
          >
            <indicator-config
              v-if="form.resourceId"
              :value="form.config.performance"
              :meta="form.resourceClass"
              @change="performanceSet"
            ></indicator-config>
          </el-form-item>
        </el-collapse-item>
        <el-collapse-item v-if="form.resourceId" title="TIP信息" name="3">
          <DragCheckListVue
            :listData="tipInfoTreeData"
            ref="tipInfoList"
            @check="tipInfoCheck"
          />
        </el-collapse-item>
        <el-collapse-item title="右键菜单信息" name="4">
          <DragCheckListVue
            :listData="rightMenuTreeData"
            ref="rightMenuList"
            @check="rightMenuCheck"
          />
        </el-collapse-item>
      </fragment>

      <!-- 子团编辑逻辑 -->
      <fragment v-else-if="form.config.isSubgraph">
        <el-collapse-item title="资源信息" name="2">
          <el-form-item label="关联子图">
            <el-input
              placeholder="请选择"
              readonly
              v-model="form.config.subgraph.label"
            >
              <template slot="append">
                <div class="append-icon" @click="subgraphDialog = true">
                  <svg-icon
                    icon-class="select"
                    style="width: 16px; height: 16px"
                    class-name="icon-search"
                  />
                </div>
              </template>
            </el-input>
            <el-dialog
              title="关联子图"
              :visible.sync="subgraphDialog"
              width="40%"
            >
              <el-tree
                ref="subgraphTree"
                :check-strictly="true"
                show-checkbox
                :data="subgraphTreeData"
                node-key="treeId"
                @check="subgraphTreeCheck"
                :default-checked-keys="subgraphDefaultCheckedKeys"
              ></el-tree>
              <span slot="footer" class="dialog-footer">
                <el-button type="primary" @click="subgraphDialog = false"
                  >关闭</el-button
                >
              </span>
            </el-dialog>
          </el-form-item>
        </el-collapse-item>
      </fragment>
    </el-collapse>
  </el-form>
</template>

<script>
import service from "@/api/display/indicator.js";

import resourcePicker from "@/app/components/resource/picker/index.vue";
import ImgSetting from "@/app/components/imgSetting";
import IndicatorConfig from "@/app/monitor/topology/childComps/indicatorConfig.vue";
import { getCategoryTree,  } from "@/api/topology";
import DragCheckListVue from "../childComps/DragCheckList.vue";

export default {
  name: "TopoNodeEdit",

  components: {
    resourcePicker,
    ImgSetting,
    IndicatorConfig,
    DragCheckListVue,
  },

  data() {
    return {
      currentNode:
        JSON.parse(window.localStorage.getItem("currentTopoNode")) || {},
      name: ["1", "2", "3", "4"],
      form: {
        label: "",
        img: "",
        showLabel: "",
        width: 0,
        height: 0,
        x: "",
        y: "",
        showHalo: "",
        resourceId: null,
        resourceClass: "topology.default",
        config: {
          isSubgraph: false,
          subgraph: {},
          performance: {},
          tipInfo: [],
          contextMenuInfo: [],
        },
      },
      subgraphTreeData: [],
      subgraphDefaultCheckedKeys: [],
      subgraphDialog: false,
      rightMenuTreeData: [
        {
          id: 1,
          label: "实时告警",
        },
        {
          id: 2,
          label: "性能详情",
        },
        {
          id: 3,
          label: "配置详情",
        },
        {
          id: 4,
          label: "Ping",
        },
      ],
      tipInfoTreeData: [],
    };
  },

  watch: {
    "form.resourceClass": {
      handler(val) {
        if (val) {
          this.updateTipInfo(val);
        }
      },
    },
  },

  mounted() {},

  methods: {
    updateForm(item) {
      // console.log("🚀 ~ updateForm ~ item:", item);
      if (item) {
        // this.nodeInfo = item;
        this.form = {
          ...item,
          x: parseInt(item.x),
          y: parseInt(item.y),
        };

        const { config } = this.form;
        // 处理子图逻辑
        if (config.subgraph) {
          const { id, isLeaf } = config.subgraph;
          this.subgraphDefaultCheckedKeys = [`${id}-${isLeaf}`];
        } else {
          config.subgraph = {};
        }

        if (config.contextMenuInfo.length > 0) {
          this.$refs.rightMenuList.setCheckedKeys(config.contextMenuInfo);
        }

        if (config.isSubgraph) {
          this.getCategoryTree();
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
    handleChange(val) {},
    showHaloChange(val) {
      this.updateNodeInfo();
    },
    resourceChange(id, val) {
      console.log("🚀 ~ resourceChange ~ id, val:", id, val)
      const { metaClass, icon, label } = val;
      this.updateTipInfo(metaClass);
      if (id === undefined) {
        this.form.resourceId = null;
        this.form.resourceClass = "";
      } else {
        this.form.resourceClass = metaClass;
        this.form.resourceId = id;
      }

      if (this.form.label.includes("未命名")) {
        if (icon) {
          this.form.img = icon;
        }

        if (label) {
          this.form.label = label;
        }
      }
      this.updateNodeInfo();
    },
    resourceConfirm(id, val) {
      this.$attrs.autoConnectEdge(id, this.form.id);
    },
    performanceSet(val, config) {
      if (val) {
        this.form.config.performance.reverse = val.reverse;
        this.form.config.performance.type = config.type;
        this.updateNodeInfo();
      }
    },

    getCategoryTree() {
      getCategoryTree().then((res) => {
        if (res.data.length > 0) {
          const resortTree = (branch, parentId) => {
            branch.forEach((item, index) => {
              if (item.children && item.children.length > 0) {
                resortTree(item.children, item.id);
              }
              const { id, isLeaf } = item;
              item.treeId = `${item.id}-${item.isLeaf}`;
              // 相等或者不是拓扑图，均不可选择
              item.disabled =
                !isLeaf ||
                `${this.currentNode.id}-${this.currentNode.isLeaf}` ===
                  item.treeId;
            });
          };
          resortTree(res.data, 0);

          this.subgraphTreeData = res.data;
        }
      });
    },

    subgraphTreeCheck(data, { checkedNodes, checkedKeys }) {
      this.$refs.subgraphTree.setCheckedNodes([data]);
      this.form.config.subgraph = {
        id: data.id,
        isLeaf: data.isLeaf,
        label: data.label,
      };

      this.$emit("updateNodeInfo", this.form);
    },

    rightMenuCheck(data) {
      this.form.config.contextMenuInfo = data;
      this.$emit("updateNodeInfo", this.form);
    },

    updateTipInfo(resourceClass) {
      const val = resourceClass;
      service.list(val).then((res) => {
        if (res.data) {
          const { config } = this.form;
          const serverData = res.data.map((item) => ({
            id: item.id,
            label: item.label,
            name: item.name,
          }));
          if (config.tipInfo.length > 0) {
            this.tipInfoTreeData = config.tipInfo;
            const existedIds = config.tipInfo.map((item) => item.id);
            serverData.forEach((item) => {
              if (!existedIds.includes(item.id)) {
                this.tipInfoTreeData.push({
                  id: item.id,
                  label: item.label,
                  name: item.name,
                  checked: false,
                });
              }
            });
          } else {
            this.tipInfoTreeData = serverData;
          }
          this.$refs.tipInfoList?.setCheckedKeys(this.tipInfoTreeData);
        }
      });
    },
    tipInfoCheck(data) {
      this.form.config.tipInfo = data;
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
.custom-tree-node-icon {
  position: absolute;
  left: 0;
  top: 4px;
}
</style>

<style lang="scss">
.right-attr-box {
  .node-edit-form {
    .img-cover {
      display: block;
    }
    .img-noImg {
      width: 60px;
      height: 60px;
    }
    .el-form-item__label {
      font-weight: normal;
    }
  }
  .el-tree-node {
    position: relative;
  }
}
</style>
