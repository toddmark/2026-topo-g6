<template>
  <hite-form
    class="node-edit-form"
    label-position="left"
    ref="form"
    :model="form"
    label-width="80px"
  >
    <el-collapse class="collapse" @change="handleChange" v-model="name">
      <el-collapse-item title="基本信息" name="1">
        <!-- 示意节点 -->
        <hite-form-item label="图元名称" iStyle="." v-if="!form.resourceId">
          <hite-input
            type="textarea"
            :autosize="{ minRows: 1, maxRows: 4 }"
            :maxlength="50"
            @blur="updateNodeInfo"
            v-model="form.config.customLabel"
            :class="'multi-label-input'"
          ></hite-input>

          <hite-checkbox v-model="form.showLabel" @change="updateNodeInfo" />
          <!-- <span v-if="form.resourceId" class="label-reset" @click="labelReset">
            <hite-svg-theme class="icon" :icon="'#icon-zhongzhi'" />
          </span> -->
        </hite-form-item>
        <!-- 示意节点 -->
        <!-- <hite-form-item label="图元下标" iStyle="." v-if="!form.resourceId">
          <hite-switch
            v-model="form.showLabel"
            :active-value="true"
            :inactive-value="false"
            @change="updateNodeInfo"
          >
          </hite-switch>
        </hite-form-item> -->

        <!-- 物理节点 -->
        <div v-if="form.resourceId" class="multi-label-container">
          <span class="iconfont icon-cuowutishi multi-label-icon"></span>
          <span class="multi-label-tip">勾选图元下标显示内容</span>
          <hite-form-item :label="nodeLabelOptions[0].label" iStyle=".">
            <hite-input
              type="textarea"
              :autosize="{ minRows: 1, maxRows: 4 }"
              :maxlength="50"
              @blur="updateNodeInfo"
              v-model="form.config.customLabel"
              :class="form.resourceId && 'multi-label-input'"
            ></hite-input>
            <hite-checkbox
              :key="form.id"
              class="multi-label-checkbox"
              :checked="
                form.config.nodeLabelType.includes(nodeLabelOptions[0].value)
              "
              @change="changeMultiLabel(nodeLabelOptions[0].value)"
            />
          </hite-form-item>

          <hite-form-item :label="nodeLabelOptions[1].label" iStyle=".">
            <span
              @click="toResourcePickerClick"
            >
              <hite-input
                :maxlength="50"
                @blur="updateNodeInfo"
                :value="form.config.resourceInfo.label"
                :class="form.resourceId && 'multi-label-input blue-link'"
                readonly
              ></hite-input>
            </span>
            <hite-checkbox
              :key="form.id"
              class="multi-label-checkbox"
              :checked="
                form.config.nodeLabelType.includes(nodeLabelOptions[1].value)
              "
              @change="changeMultiLabel(nodeLabelOptions[1].value)"
            />
          </hite-form-item>

          <hite-form-item :label="nodeLabelOptions[2].label" iStyle=".">
            <hite-input
              :maxlength="50"
              @blur="updateNodeInfo"
              :value="form.config.resourceInfo.ip"
              :class="form.resourceId && 'multi-label-input'"
              readonly
            ></hite-input>
            <hite-checkbox
              :key="form.id"
              class="multi-label-checkbox"
              :checked="
                form.config.nodeLabelType.includes(nodeLabelOptions[2].value)
              "
              @change="changeMultiLabel(nodeLabelOptions[2].value)"
            />
          </hite-form-item>

          <hite-form-item
            :label="nodeLabelOptions[3].label"
            iStyle="."
            v-if="
              !__isMeta(form.resourceClass, 'database') &&
              !__isMeta(form.resourceClass, 'middleware')
            "
          >
            <hite-input
              :maxlength="50"
              @blur="updateNodeInfo"
              :value="form.config.resourceInfo.mac"
              :class="form.resourceId && 'multi-label-input'"
              readonly
            ></hite-input>
            <hite-checkbox
              :key="form.id"
              class="multi-label-checkbox"
              :checked="
                form.config.nodeLabelType.includes(nodeLabelOptions[3].value)
              "
              @change="changeMultiLabel(nodeLabelOptions[3].value)"
            />
          </hite-form-item>
        </div>

        <!-- <hite-form-item label="图元下标" iStyle="." v-if="form.resourceId">
          <hite-select
            v-model="form.config.nodeLabelType"
            collapse-tags
            multiple
            @change="updateNodeInfo"
          >
            <el-option
              v-for="item in nodeLabelOptions"
              :key="item.value"
              :value="item.value"
              :label="item.label"
            ></el-option>
          </hite-select>
        </hite-form-item> -->
        <hite-form-item label="图元logo" iStyle=".">
          <img-setting
            :auto-commit="true"
            @change="updateNodeInfo"
            ref="imgSetting"
            v-model="form.img"
            :wh="32"
            :category="imgCategory"
            :uploadCategory="
              imgCategory.length > 1 ? imgCategory[1] : imgCategory[0]
            "
            :popoverWidth="290"
            @select="updateNodeInfo('imgSelect')"
          >
          </img-setting>
        </hite-form-item>
        <hite-form-item label="图元比例" iStyle=".">
            <hite-radio-group
              v-model="form.config.aspectRatio"
              :options="[
                { value: 'oneToOne', label: '1:1' },
                { value: 'custom', label: '自定义' },
              ]"
              @change="updateNodeInfo()"
            >
            </hite-radio-group>
        </hite-form-item>
        <hite-form-item v-if="form.config.aspectRatio === 'oneToOne'" label="图元尺寸" iStyle=".">
          <el-input-number
            controls-position="right"
            class="topo-edit-slider"
            v-model="form.width"
            @change="updateNodeInfo('width')"
            :min="minNodeWidth"
            :max="maxNodeWidth"
          />
        </hite-form-item>
        <hite-form-item v-else-if="form.config.aspectRatio === 'custom'" label="图元尺寸" iStyle=".">
          <div class="pos-input">
            <span class="label">宽</span>
            <el-input-number
              v-model="form.width"
              @change="updateNodeInfo()"
              label="描述文字"
              :controls="false"
              size="mini"
              :min="minNodeWidth"
              :max="maxNodeWidth"
            ></el-input-number>
          </div>
          <div class="pos-input">
            <span class="label">高</span>
            <el-input-number
              v-model="form.height"
              @change="updateNodeInfo()"
              label="描述文字"
              :controls="false"
              size="mini"
              :min="minNodeHeight"
              :max="maxNodeHeight"
            ></el-input-number>
          </div>
        </hite-form-item>
        <hite-form-item label="锁定位置">
          <hite-switch
            v-model="form.config.isLock"
            :active-value="true"
            :inactive-value="false"
            @change="updateNodeInfo"
            :disabled="form.comboId !== undefined"
          >
          </hite-switch>
        </hite-form-item>
        <hite-form-item label="图元位置" iStyle=".">
          <div class="pos-input">
            <span class="label">X</span>
            <el-input-number
              v-model="form.x"
              @change="updateNodeInfo"
              label="描述文字"
              :controls="false"
              size="mini"
              :disabled="form.config.isLock"
              :min="-9999"
              :max="9999"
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
              :disabled="form.config.isLock"
              :min="-9999"
              :max="9999"
            ></el-input-number>
          </div>
        </hite-form-item>

        <hite-form-item label="文本颜色" iStyle=".">
          <hite-color-picker
            v-model="form.style.text.color"
            @change="updateNodeInfo"
            class="node-edit-picker"
          ></hite-color-picker>
        </hite-form-item>

        <hite-form-item label="文本大小" iStyle=".">
          <el-input-number
            controls-position="right"
            @change="updateNodeInfo('fontSize')"
            v-model="form.config.fontSize"
            :min="12"
            :max="50"
            class="node-edit-form-text-size"
          />
        </hite-form-item>

        <hite-form-item label="文本位置" iStyle=".">
          <hite-radio-group
            v-model="form.config.labelPos"
            :options="[
              { value: 'bottom', label: '下' },
              { value: 'right', label: '右' },
            ]"
            @change="updateNodeInfo"
          >
          </hite-radio-group>
        </hite-form-item>

        <hite-form-item
          v-if="form.config.isVirtualNode"
          label="图元层级"
          iStyle="."
        >
          <el-input-number
            @change="updateNodeInfo"
            v-model="form.config.nodeLayer"
            controls-position="right"
            :min="1"
            :max="99"
          />
        </hite-form-item>
      </el-collapse-item>
      <template v-if="!form.config.isVirtualNode">
        <el-collapse-item v-show="false" v-if="form.resourceId" title="" name="2">
          <template slot="title">
            资源信息
            <span
              v-if="form.resourceId"
              class="collapse-title-reset"
              @click.stop="resourceReset"
            >
              <el-tooltip
                key="reset-resource-info"
                content="重置"
                placement="bottom"
              >
                <hite-svg-theme class="icon" :icon="'#icon-zhongzhi'" />
              </el-tooltip>
            </span>
          </template>
          <hite-form-item label="资源名称" iStyle=".">
            <resource-picker
              ref="resourcePicker"
              v-model="form.resourceId"
              @change="resourceChange"
              meta="Resource"
              ignore="Subnet,Link"
              :readonly="true"
            ></resource-picker>
          </hite-form-item>
          <hite-form-item
            v-if="isShowHalo()"
            label="光圈设置"
            iStyle="."
          >
            <hite-switch
              v-model="form.showHalo"
              :active-value="true"
              :inactive-value="false"
              @change="showHaloChange"
            >
            </hite-switch>
          </hite-form-item>
          <hite-form-item
            v-if="isShowHalo() && form.showHalo"
            label="性能指标"
            iStyle="."
          >
            <indicator-config
              v-if="form.resourceId"
              :value="form.config.performance"
              :meta="form.resourceClass"
              @change="performanceSet"
            ></indicator-config>
          </hite-form-item>
        </el-collapse-item>
        <el-collapse-item
          v-if="$$hiteConfig.topo.config.node.tooltip && form.resourceId"
          name="3"
        >
          <template slot="title">
            TIP信息
            <span
              v-if="tipInfoBtnEdit"
              class="collapse-title-reset"
              @click.stop="tipInfoReset"
            >
              <el-tooltip
                key="reset-tip-info"
                content="重置"
                placement="bottom"
              >
                <hite-svg-theme class="icon" :icon="'#icon-zhongzhi'" />
              </el-tooltip>
            </span>
            <span v-else class="collapse-title-edit" @click.stop="tipInfoEdit">
              <el-tooltip key="edit-tipInfo" content="编辑" placement="bottom">
                <hite-svg-theme class="icon" icon="#icon-bianji" />
              </el-tooltip>
            </span>
          </template>
          <DragCheckListVue
            :listData="tipInfoTreeData"
            ref="tipInfoList"
            @check="tipInfoCheck"
            :disabled="!tipInfoBtnEdit"
          />
        </el-collapse-item>
        <el-collapse-item
          v-if="
            form.resourceId && !$$hiteConfig.topo.config.node.overContextMenu
          "
          name="4"
        >
          <template slot="title">
            右键菜单信息
            <span
              v-if="contextMenuBtnEdit"
              class="collapse-title-reset"
              @click.stop="contextMenuReset"
            >
              <el-tooltip
                key="reset-menu-info"
                content="重置"
                placement="bottom"
              >
                <hite-svg-theme class="icon" :icon="'#icon-zhongzhi'" />
              </el-tooltip>
            </span>
            <span
              v-else
              class="collapse-title-edit"
              @click.stop="contextMenuEdit"
            >
              <el-tooltip key="edit-tipInfo" content="编辑" placement="bottom">
                <hite-svg-theme class="icon" icon="#icon-bianji" />
              </el-tooltip>
            </span>
          </template>
          <DragCheckListVue
            :listData="contextMenuTreeData.filter(item => item.name !== 'resourceDelete')"
            ref="contextMenuList"
            @check="contextMenuCheck"
            :disabled="!contextMenuBtnEdit"
          />
        </el-collapse-item>
      </template>

      <!-- 示意图元编辑逻辑 -->
      <template v-else-if="form.config.isVirtualNode">
        <el-collapse-item title="关联拓扑图" name="2">
          <hite-form-item label="拓扑图" iStyle=".">
            <el-input
              placeholder="请选择"
              readonly
              v-model="form.config.virtualNode.label"
            >
              <template slot="append">
                <div class="append-icon" @click="virtualNodeDialog = true">
                  <i class="iconfont" style="font-size: 16px; color: #39adff"
                    >&#xe693;</i
                  >
                </div>
              </template>
            </el-input>
            <hite-dialog
              title="拓扑图"
              :visible.sync="virtualNodeDialog"
              width="40%"
              @close="virtualNodeDialog = false"
            >
              <el-tree
                class="virtual-node-tree"
                ref="virtualNodeTree"
                :check-strictly="true"
                show-checkbox
                :data="virtualNodeTreeData"
                node-key="treeId"
                @check="virtualNodeTreeCheck"
                :default-checked-keys="virtualNodeDefaultCheckedKeys"
              >
                <div
                  class="custom-tree-node"
                  :data-treeId="`${data.id}-${data.isLeaf}`"
                  slot-scope="{ data }"
                >
                  <div class="node-icon">
                    <svg v-if="!data.isLeaf" class="hite-iconfont">
                      <use xlink:href="#icon-wenjianjia"></use>
                    </svg>
                    <svg v-if="data.isLeaf" class="hite-iconfont">
                      <use xlink:href="#icon-tu"></use>
                    </svg>
                    <span>{{ data.label }}</span>
                  </div>
                </div>
              </el-tree>
              <span slot="footer" class="dialog-footer">
                <hite-button type="plain" @click="cancelVirtualNode"
                  >取消</hite-button
                >
                <hite-button @click="virtualNodeDialog = false"
                  >确定</hite-button
                >
              </span>
            </hite-dialog>
          </hite-form-item>
        </el-collapse-item>
      </template>
    </el-collapse>
  </hite-form>
</template>

<script>
import service from "@/api/display/indicator.js";

import resourcePicker from "@/app/components/resource/picker/index.vue";
import ImgSetting from "@/app/components/imgSetting";
import IndicatorConfig from "@/app/monitor/topology/childComps/indicatorConfig.vue";
import { getCategoryTree } from "@/api/topology";
import DragCheckListVue from "../childComps/DragCheckList.vue";
import { ipRangeNoMenu, nodeLabelOptions } from "../constant";
import toolService from "@/api/operation/toolService";
import { isShallow } from "vue";
import { getDefaultColor } from "../g6Assets/utils";

const FormInit = {
  config: {
    isVirtualNode: false, // 是否示意图元
    nodeLayer: 1,
    virtualNode: {},
    lastVirtualNodeLabel: "",
    performance: {},
    tipInfo: [],
    tipInfoBtnEdit: true,
    contextMenuInfo: [],
    contextMenuBtnEdit: true,
    fontSize: 12,
    resourceInfo: {},
    customLabel: "",
    aspectRatio: "oneToOne", // 比例 oneToOne, custom
    labelPos: "bottom", // 文本位置, bottom, right
  },
  style: {
    text: {
      color: "",
    },
  },
};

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
      name: ["1", "2",],
      form: {
        label: "",
        img: "",
        showLabel: "",
        width: 50,
        height: 50,
        x: "",
        y: "",
        showHalo: "",
        resourceId: null,
        resourceClass: "topology.default",
        config: {
          ...JSON.parse(JSON.stringify(FormInit.config)),
        },
        style: {
          ...JSON.parse(JSON.stringify(FormInit.style)),
        },
      },
      tipInfoBtnEdit: false,
      contextMenuBtnEdit: false,
      origin: {
        label: "",
        showHalo: false,
        performance: {},
        tipInfo: [],
        contextMenuTreeData: [],
      },
      minNodeWidth: 2,
      maxNodeWidth: 500,
      minNodeHeight: 2,
      maxNodeHeight: 500,
      virtualNodeTreeData: [],
      virtualNodeDefaultCheckedKeys: [],
      virtualNodeDialog: false,
      contextMenuTreeData: [],
      tipInfoTreeData: [],
      nodeLabelOptions,
    };
  },

  watch: {
    // "form.resourceClass": {
    //   handler(val) {
    //     if (val) {
    //       this.updateTipInfo(val);
    //     }
    //   },
    // },
  },

  computed: {
    imgCategory() {
      if (this.form.resourceClass) {
        return ["topology.node", `meta.${this.form.resourceClass}`];
      } else {
        //! form.resourceClass, 有默认值. 这里不会走到，只是以防万一
        return ["topology.node"];
      }
    },
  },

  mounted() {},

  methods: {
    updateForm(item) {
      if (item) {
        // this.nodeInfo = item;
        // *1.先组合config
        const tempConfig = {
          ...JSON.parse(JSON.stringify(FormInit.config)),
          ...item.config,
        };

        const tempStyle = {
          ...JSON.parse(JSON.stringify(FormInit.style)),
          ...item.style,
        };

        if (tempStyle.text?.color) {
          tempStyle.text.color = getDefaultColor({color: tempStyle.text.color});
        }

        this.form = {
          ...this.form,
          ...item,
          config: tempConfig,
          style: tempStyle,
          x: parseInt(item.x),
          y: parseInt(item.y),
        };

        const { config } = this.form;

        if (!config.nodeLabelType) {
          config.nodeLabelType = [nodeLabelOptions[2].value];
        }

        // 处理示意图元
        if (config.virtualNode) {
          const { id, isLeaf } = config.virtualNode;
          this.virtualNodeDefaultCheckedKeys = [`${id}-${isLeaf}`];
        } else {
          config.virtualNode = {};
        }

        if (!config.performance) {
          this.form.config.performance = {};
        }

        if (config.contextMenuInfo?.length > 0) {
          this.contextMenuTreeData = config.contextMenuInfo;
          const checked = config.contextMenuInfo
            .filter((item) => item.checked)
            .map((item) => item.id);
          this.$nextTick(() => {
            this.$refs.contextMenuList?.setCheckedKeys(config.contextMenuInfo);
          });
        }

        if (config.isVirtualNode) {
          this.getCategoryTree();
          if (!config.nodeLayer) {
            // config.nodeLayer = 1;
          }
        }

        if (config.tipInfoBtnEdit === undefined) {
          config.tipInfoBtnEdit = true;
        }
        this.tipInfoBtnEdit = config.tipInfoBtnEdit;

        if (config.contextMenuBtnEdit === undefined) {
          config.contextMenuBtnEdit = true;
        }
        this.contextMenuBtnEdit = config.contextMenuBtnEdit;

        this.origin = {
          label: this.form.config?.resourceInfo?.ip || this.form.label,
          showHalo: false,
          performance: {},
          tipInfo: [],
        };

        if (!this.form.config.isVirtualNode) {
          this.updateTipInfo(this.form.resourceClass);
          this.getContextMenuInfo(this.form.resourceClass);
        }
      } else {
        console.error(new Error("检测到 updateForm 方法 item 类型错误"));
      }
    },

    updateNodeInfo(type) {
      if (this.form.width && this.form.config.aspectRatio === "oneToOne") {
        this.form.height = this.form.width;
      }

      if (this.form.config.isVirtualNode) {
        if (this.form.showLabel) {
          this.form.config.nodeLabelType = [nodeLabelOptions[0].value];
        } else {
          this.form.config.nodeLabelType = [];
        }
      }

      if (type === "imgSelect") {
        // 用户触发select 视为自定义
        this.form.config.hasImged = true;
      } else if (this.form.img === "") {
        this.form.config.hasImged = false;
      }

      if (this.form.type === "topo-node-card") {
        if (type === "fontSize") {
          this.form.width = Math.round((50 / 12) * this.form.config.fontSize);
          this.form.height = this.form.width;
        }
        if (type === "width") {
          this.form.config.fontSize = Math.round((12 / 50) * this.form.width);
        }
      }

      this.$emit("updateNodeInfo", this.form);
    },

    handleChange(val) {},
    showHaloChange(val) {
      this.updateNodeInfo();
    },
    resourceChange(id, val) {
      // console.log("🚀 ~ resourceChange ~ val:", val);
      const { metaClass, icon, label } = val;
      this.updateTipInfo(metaClass);
      this.getContextMenuInfo(metaClass);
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
    performanceSet(val, config) {
      if (val) {
        this.form.config.performance.reverse = val.reverse;
        if (config) {
          this.form.config.performance.type = config.type;
        }
        this.updateNodeInfo();
      }
    },

    hasSubnetAuth() {
      return this.$store.getters.roles.includes("subnetTopology");
    },

    getCategoryTree() {
      getCategoryTree().then((res) => {
        if (res.data.length > 0) {
          let existedTreeId = [];
          let currNodeData = null;
          const { virtualNode } = this.form.config;
          const resortTree = (branch, parentId) => {
            branch.forEach((item, index) => {
              if (item.children && item.children.length > 0) {
                resortTree(item.children, item.id);
              }
              const { id, isLeaf } = item;
              item.treeId = `${item.id}-${item.isLeaf}`;
              existedTreeId.push(item.treeId);
              // 相等或者不是拓扑图，均不可选择
              item.disabled =
                !isLeaf ||
                `${this.currentNode.id}-${this.currentNode.isLeaf}` ===
                  item.treeId ||
                item.treeId === `${this.$attrs.currentTopoId}-false`;
              if (item.id === virtualNode.id) {
                currNodeData = item;
              }
            });
          };

          res.data.map((item, index) => {
            if (item.name === "subnet") {
              if (!this.hasSubnetAuth()) {
                // 踢掉没有权限的
                res.data.splice(index, 1);
              }
            }
          });
          resortTree(res.data, 0);

          let isDelete =
            virtualNode &&
            virtualNode.id &&
            !existedTreeId.includes(`${virtualNode.id}-${virtualNode.isLeaf}`);
          if (isDelete) {
            this.form.config.virtualNode.label = "已删除";
          } else {
            this.form.config.virtualNode.label =
              currNodeData?.label || this.form.config.virtualNode.label;
            this.lastVirtualNodeLabel = this.form.config.virtualNode.label;
          }
          this.virtualNodeTreeData = res.data;
        }
      });
    },

    virtualNodeTreeCheck(data, { checkedNodes, checkedKeys }) {
      const selectedLength = this.$refs.virtualNodeTree.getCheckedKeys().length;
      if (selectedLength === 0) {
        this.$refs.virtualNodeTree.setCheckedNodes([]);
      } else {
        this.$refs.virtualNodeTree.setCheckedNodes([data]);
      }

      if (selectedLength === 0) {
        this.form.config.virtualNode = {};
      } else {
        this.form.config.virtualNode = {
          id: data.id,
          isLeaf: data.isLeaf,
          label: data.label,
        };
      }

      this.$emit("updateNodeInfo", this.form);
    },

    contextMenuCheck(data) {
      this.form.config.contextMenuInfo = data;
      this.$emit("updateNodeInfo", this.form);
    },

    updateTipInfo(resourceClass) {
      const val = resourceClass;
      service.getIndicatorConfig(val, "0").then((res) => {
        if (res.data) {
          const { config } = this.form;
          const serverData = res.data.filter(item => item.selected).map((item) => ({
            id: item.id,
            label: item.label,
            name: item.name,
            checked: item.selected,
            element: item.element,
            dict: item.dict,
          }));
          if (config.tipInfo && config.tipInfo.length > 0) {
            this.tipInfoTreeData = config.tipInfo;
            const existedIds = config.tipInfo.map((item) => item.id);
            serverData.forEach((item) => {
              if (!existedIds.includes(item.id)) {
                this.tipInfoTreeData.push({
                  id: item.id,
                  label: item.label,
                  name: item.name,
                  checked: item.selected,
                  element: item.element,
                  dict: item.dict,
                });
              } else {
                //已存在的数据暂不处理
                // console.log('item',item);
              }
            });
          } else {
            this.tipInfoTreeData = serverData;
            // config.tipInfo = serverData;
          }
          this.origin.tipInfo = JSON.parse(JSON.stringify(serverData));
          this.$refs.tipInfoList?.setCheckedKeys(this.tipInfoTreeData);
        }
      });
    },

    tipInfoCheck(data) {
      this.form.config.tipInfo = data;
      this.$emit("updateNodeInfo", this.form);
    },

    labelReset() {
      this.form.label = this.origin.label;
      this.$emit("updateNodeInfo", this.form);
    },

    resourceReset() {
      this.form.config.performance = this.origin.performance;
      this.form.showHalo = this.origin.showHalo;
      this.$emit("updateNodeInfo", this.form);
    },

    tipInfoEdit() {
      this.tipInfoBtnEdit = true;
      this.form.config.tipInfoBtnEdit = true;
      this.$emit("updateNodeInfo", this.form);
    },

    tipInfoReset() {
      this.tipInfoBtnEdit = false;
      this.form.config.tipInfoBtnEdit = false;
      this.form.config.tipInfo = [];
      this.tipInfoTreeData = JSON.parse(JSON.stringify(this.origin.tipInfo));
      this.$refs.tipInfoList?.setCheckedKeys(this.origin.tipInfo);
      this.$emit("updateNodeInfo", this.form);
    },

    contextMenuEdit() {
      this.contextMenuBtnEdit = true;
      this.form.config.contextMenuBtnEdit = true;
      this.$emit("updateNodeInfo", this.form);
    },

    contextMenuReset() {
      this.contextMenuBtnEdit = false;
      this.form.config.contextMenuBtnEdit = false;
      this.form.config.contextMenuInfo = [];
      this.contextMenuTreeData = JSON.parse(
        JSON.stringify(this.origin.contextMenuTreeData)
      );
      this.$refs.contextMenuList?.setCheckedKeys(
        this.origin.contextMenuTreeData
      );
      this.$emit("updateNodeInfo", this.form);
    },

    cancelVirtualNode() {
      // this.$refs.virtualNodeTree.setCheckedNodes([]);
      // this.virtualNodeDefaultCheckedKeys = [];
      // this.form.config.virtualNode = {};
      this.form.config.virtualNode.label = this.lastVirtualNodeLabel;
      this.virtualNodeDialog = false;
    },

    getContextMenuInfo(metaClass) {
      toolService.getContextMenu(metaClass).then((res) => {
        const originData = res.data.filter(item => item.selected)
          .filter((item) => {
            if (this.$isIpRangeRole()) {
              return !ipRangeNoMenu.includes(item.columnValue)
            }
            return true ;
          })
          .map((item) => {
            return {
              id: item.columnValue,
              label: item.columnLabel,
              name: item.columnValue,
              checked: item.selected,
              type: item.type
            };
          })
          .filter((item) => item.label);
        const { config } = this.form;
        this.origin.contextMenuTreeData = JSON.parse(
          JSON.stringify(originData)
        );

        if (config.contextMenuInfo && config.contextMenuInfo.length > 0) {
          this.contextMenuTreeData = config.contextMenuInfo;
        } else {
          this.contextMenuTreeData = originData;
        }
        this.$refs.contextMenuList?.setCheckedKeys(this.contextMenuTreeData);

        this.rebuildContxtDate();
      });
    },
    rebuildContxtDate() {
      const getToolItem = this.contextMenuTreeData.filter(item => item.type === 'tool');
      const getOtherItem = this.contextMenuTreeData.filter(item => item.type !== 'tool');
      this.contextMenuTreeData = [ ...getOtherItem, ...getToolItem];
    },
    changeMultiLabel(type) {
      if (this.form.config.nodeLabelType.includes(type)) {
        this.form.config.nodeLabelType.splice(
          this.form.config.nodeLabelType.indexOf(type),
          1
        );
      } else {
        this.form.config.nodeLabelType.push(type);
      }
      this.updateNodeInfo();
    },

    isShowHalo() {
      return false;
      return this.$$hiteConfig.topo.config.node.showHalo
      && this.form.resourceId
      && !['macDevice', 'hubDevice'].includes(this.form.resourceClass)
    },
    toResourcePickerClick() {
      const fnToDetail = this.$refs.resourcePicker.toDetail;
      if (typeof fnToDetail === 'function') {
        fnToDetail(this.form.config.resourceInfo);
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.custom-tree-node-icon {
  position: absolute;
  left: 0;
  top: 4px;
}

.virtual-node-tree {
  .custom-tree-node {
    font-size: 14px;
    display: flex;
    justify-content: space-between;
    width: 100%;
    margin-right: 6px;
    &:hover {
      .node-operate {
        display: block;
      }
    }
  }
  .node-icon {
    max-width: 150px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .hite-iconfont {
    width: 18px;
    height: 18px;
  }
}
.node-edit-picker {
  ::v-deep .font-color-outer-wrapper {
    width: 200px;
    height: 32px;
  }
  ::v-deep .color-eye {
    width: 170px;
  }
}
</style>

<style lang="scss">
</style>
