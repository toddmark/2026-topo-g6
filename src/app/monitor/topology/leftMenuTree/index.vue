<template>
  <div ref="treeMenuContainer" class="tree-menu-container" contextmenu="">
    <div class="search-panel">
      <el-input
        class="tree-search"
        placeholder="拓扑图/目录搜索"
        suffix-icon="el-icon-search"
        v-model="filterText"
        @focus="changeSearch"
      >
      </el-input>
      <el-popover
        v-permission="[`monitor:topology:add`]"
        placement="bottom-start"
        width="126"
        trigger="hover"
      >
        <ul class="popover-menu">
          <li @click.stop="openNameDialog('文件夹')" class="menu-item">
            <svg class="hite-iconfont">
              <use xlink:href="#icon-wenjianjia"></use>
            </svg>
            新建文件夹
          </li>
          <li @click.stop="openNameDialog('拓扑图')" class="menu-item">
            <svg class="hite-iconfont">
              <use xlink:href="#icon-tu"></use>
            </svg>
            新建拓扑图
          </li>
        </ul>
        <span class="add-operate-icon" slot="reference">
          <hite-svg-theme :icon="'#icon-tuoputu'" />
        </span>
      </el-popover>
    </div>
      <!-- :default-expanded-keys=" currentNode ? [`${currentNode.id}-${currentNode.isLeaf}`] : [] " -->
    <el-tree
      class="menu-tree"
      :data="treeData"
      :filter-node-method="
        (value, data, node) => this.$filterNode(value, data, node)
      "
      ref="tree"
      draggable
      :expand-on-click-node="false"
      :allow-drop="allowDrop"
      @node-click="nodeClick"
      @node-drop="nodeDrop"
      @node-expand="nodeExpand"
      @node-collapse="nodeCollapse"
      :allow-drag="allowDrag"
      highlight-current
      node-key="treeId"
      :current-node-key="`${currentNode.id}-${currentNode.isLeaf}`"
    >
      <div
        class="custom-tree-node"
        :class="getCustomTreeNode(data)"
        :data-treeId="`${data.id}-${data.isLeaf}`"
        slot-scope="{ data }"
      >
        <div class="node-icon">

          <svg v-if="!data.isLeaf && !data.isDevice" class="hite-iconfont">
            <use xlink:href="#icon-wenjianjia"></use>
          </svg>
          <svg v-else-if="data.isLeaf" class="hite-iconfont">
            <use xlink:href="#icon-tu"></use>
          </svg>
          <img class="img" v-else-if="data.isDevice" :src="data.img" />
          <span class="label-text">
            <hite-tooltip
              :content="data.label"
              placement="top-start"
              :visible-arrow="true"
              :enterable="false"
            >
              <span
                :class="[
                  'tooltip-label',
                  {
                    'is-thales':
                      $$hiteConfig.topo.config.topoTree.treeWidth > 280 &&
                      data.isLeaf,
                  },
                ]"
              >
                {{ data.label }}
              </span>
            </hite-tooltip>
          </span>
        </div>
        <div v-if="!data.isDevice" class="node-operate">
          <template v-if="data.name !== 'subnet'">
            <!-- 文件夹操作  -->
            <el-tooltip
              content="新建拓扑图"
              placement="bottom"
              v-if="!data.isLeaf"
              v-permission="[`monitor:topology:add`]"
              :enterable="false"
            >
              <span
                @click.stop="openNameDialog('拓扑图', data, false)"
                class="item-ope"
              >
                <svg class="hite-iconfont">
                  <use xlink:href="#icon-tu"></use>
                </svg>
              </span>
            </el-tooltip>
            <el-tooltip
              content="新建文件夹"
              placement="bottom"
              v-if="!data.isLeaf && data.level < 3"
              v-permission="[`monitor:topology:add`]"
              :enterable="false"
            >
              <span
                @click.stop="openNameDialog('文件夹', data, false)"
                class="item-ope"
              >
                <svg class="hite-iconfont">
                  <use xlink:href="#icon-xinjianwenjianjia"></use>
                </svg>
              </span>
            </el-tooltip>
            <el-tooltip
              content="编辑"
              placement="bottom"
              v-if="!data.isLeaf"
              :enterable="false"
            >
              <span @click.stop="operateClick('rename', data)" class="item-ope">
                <svg class="hite-iconfont">
                  <use xlink:href="#icon-zhongmingming"></use>
                </svg>
              </span>
            </el-tooltip>
            <el-tooltip
              content="删除"
              placement="bottom"
              v-if="
                !data.isLeaf && (!data.children || data.children.length === 0)
              "
              :enterable="false"
            >
              <span
                @click.stop="operateClick('delete', data)"
                class="item-ope pop-item"
              >
                <svg class="hite-iconfont">
                  <use xlink:href="#icon-shanchutuoputu"></use>
                </svg>
              </span>
            </el-tooltip>

            <!-- topo图操作  -->
            <el-tooltip
              content="编辑"
              placement="bottom"
              v-if="data.isLeaf && data.flag === '1'"
              v-permission="[`topology:id:${data.id}:edit`]"
              :enterable="false"
            >
              <span @click.stop="operateClick('rename', data)" class="item-ope">
                <svg class="hite-iconfont">
                  <use xlink:href="#icon-zhongmingming"></use>
                </svg>
              </span>
            </el-tooltip>
            <el-tooltip
              content="复制"
              placement="bottom"
              v-if="data.isLeaf"
              v-permission="[`monitor:topology:add`]"
              :enterable="false"
            >
              <span
                @click.stop="operateClick('copy', data)"
                class="item-ope pop-item"
              >
                <svg class="hite-iconfont">
                  <use xlink:href="#icon-fuzhituoputu"></use>
                </svg>
              </span>
            </el-tooltip>
            <el-tooltip
              content="删除"
              placement="bottom"
              v-if="data.isLeaf && data.flag === '1'"
              v-permission="[`topology:id:${data.id}:del`]"
              :enterable="false"
            >
              <span
                @click.stop="operateClick('delete', data)"
                class="item-ope pop-item"
              >
                <svg class="hite-iconfont">
                  <use xlink:href="#icon-shanchutuoputu"></use>
                </svg>
              </span>
            </el-tooltip>
          </template>
          <template v-else>
            <el-tooltip content="删除" placement="bottom" :enterable="false">
              <span
                @click.stop="operateClick('delete', data)"
                class="item-ope pop-item"
                v-if="data.isLeaf"
              >
                <svg class="hite-iconfont">
                  <use xlink:href="#icon-shanchutuoputu"></use>
                </svg>
              </span>
            </el-tooltip>
          </template>
          <div
            class="level-dot-panel"
            v-if="
              $$hiteConfig.topo.config.topoTree.treeWidth > 280 && data.isLeaf
            "
          >
            <span
              class="level-dot"
              v-for="item in alarmLevelOptions"
              :style="`background:${item.color}; color: ${item.level === 5 ? '#5e4a0a' : '#fff'}`"
              ><span class="font">
                {{ getNumber(data.alarmCount, item.level) }}
              </span>
            </span>
          </div>
          <span v-else>
            <span
              v-if="data.maxAlarmCount"
              class="ring"
              :style="`background-color: ${__getAlarmLevelColorValue(
                data.maxAlarmLevel
              )};`"
              >{{ data.maxAlarmCount }}</span
            >
          </span>
        </div>
      </div>
    </el-tree>

    <AddTreeNodeVue
      ref="AddTreeNode"
      @createTreeNode="createTreeNode"
      :treeData="treeData"
    />
    <!-- <button @click="addNode">Add Node</button> -->
  </div>
</template>

<script>
import {
  getCategoryTree,
  addCategory,
  deleteCategory,
  editCategory,
  categorySort,
  addTopology,
  deleteTopology,
  editTopology,
  copyTopology,
  findSubnetId,
  deleteBySubnetId,
} from "@/api/topology";
import { getDefaultSelectNode } from "./utils/index";
import AddTreeNodeVue from "../childComps/AddTreeNode.vue";
import roleService from "@/api/systemSetting/role/roleService";

export default {
  components: {
    AddTreeNodeVue,
  },
  props: ["isEdit", "getGraph"],
  data() {
    const alarmOptions = this.__getTopoAlarmLevel();
    let alarmOpsTemp = [];
    Object.keys(alarmOptions)
      .reverse()
      .forEach((item) => {
        const alarmObj = alarmOptions[item];
        alarmOpsTemp.push({
          color: alarmObj.color,
          class: alarmObj.name,
          text: alarmObj.label,
          level: Number(item),
        });
      });
    return {
      filterText: "",
      treeData: [],
      title: "",
      // 当前高亮只支持一级节点
      currentNode: JSON.parse(
        window.localStorage.getItem("currentTopoNode")
      ) || { id: null, isLeaf: null },
      expandedTree: [],
      alarmLevelOptions: alarmOpsTemp,
      hasSubnetTopology: false,
      lastClickNode: null,
    };
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  mounted() {
    this.getCategoryTree();
    this.getSystemRoles();
  },
  updated() {},
  methods: {
    getSystemRoles() {
      const config = {
        pageNum: 1,
        pageSize: 15,
        filters: [
          {
            column: "label",
            comparison: "EQ",
            params: "子网拓扑",
            condition: "AND",
            enumMultiple: false,
            meta: false,
            type: "router",
          },
        ],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
      };
      roleService.queryRole(config).then((res) => {
        if (res.status === 200) {
          if (res.data.total >= 1) {
            this.hasSubnetTopology = true;
          }
        }
      });
    },
    allowDrop(draggingNode, dropNode, type) {
      if (dropNode.data.name === "subnet") {
        return false;
      }
      // 拓扑图不可作为目录添加子节点
      if (type === "inner") {
        return !dropNode.data.isLeaf;
      }
      return true;
    },
    // addNode() {
    //   var node = new TreeNode({ name: "new node", isLeaf: false });
    //   if (!this.treeData.children) {
    //     this.treeData.children = [];
    //   }
    //   this.treeData.addChildren(node);
    // },

    getCategoryTree(fn) {
      getCategoryTree().then((res) => {
        if (res.data.length > 0) {
          const resortTree = (branch, parentId, level) => {
            level++;
            branch.forEach((item, index) => {
              if (item.children && item.children.length > 0) {
                resortTree(item.children, item.id, level);
              }
              const { id, isLeaf } = item;

              item.treeId = `${item.id}-${item.isLeaf}`;
              item.level = level;
              if (item.alarmCount?.length > 0) {
                // !告警等级越小，告警等级越高
                const maxLevel = Math.max(
                  ...item.alarmCount.map((item) => item.level)
                );
                const maxCount = item.alarmCount.filter(
                  (item) => item.level === maxLevel
                )[0];
                item.maxAlarmLevel = maxLevel;
                item.maxAlarmCount = maxCount.count > 99 ? 99 : maxCount.count;
              }

              if (
                !window.localStorage.getItem("currentTopoNode") &&
                item.flag === "0" &&
                item.name !== "subnet" // 系统预置
              ) {
                window.localStorage.setItem(
                  "currentTopoNode",
                  JSON.stringify({
                    id: item.id,
                    isLeaf: item.isLeaf,
                    parentId: item.parentId,
                    sort: item.sort,
                    label: item.label,
                    name: item.name,
                  })
                );

                this.currentNode = {
                  ...item,
                };
                this.$emit("changeCurrentTopo", { id: item.id });
              }
            });
          };

          resortTree(res.data, 0, 0);

          // 如果前面没有找到全网，则默认选中第一层的第一张图
          if (this.currentNode.id === null) {
            const item = res.data.filter(item => item.isLeaf)[0];
            if (item) {
              window.localStorage.setItem(
                "currentTopoNode",
                JSON.stringify({
                  id: item.id,
                  isLeaf: item.isLeaf,
                  parentId: item.parentId,
                  sort: item.sort,
                  label: item.label,
                  name: item.name,
                })
              );
              this.currentNode = {
                ...item,
              };
              this.$emit("changeCurrentTopo", { id: item.id });
            }
          }

          // !特殊处理子网
          res.data.map((item, index) => {
            if (item.name === "subnet") {
              if (!this.hasSubnetAuth()) {
                // 踢掉没有权限的
                res.data.splice(index, 1);
              }
              if (item.children) {
                // 子网不允许拓扑图操作
                item.children = item.children.map((item) => ({
                  ...item,
                  name: "subnet",
                }));
              }
            }
            return item;
          });
          // !特殊处理子网 end

          // 网段权限空文件夹不展示
          // if (this.$isIpRangeRole()) {
          //   res.data = this.treeFilterEmpty(res.data);
          // }
          // 网段权限空文件夹不展示

          // 如果当前展开了节点，那么节点展开状态保持不变
          if(this.lastClickNode) {
            const currentExpand = this.findNodeByTreeId(res.data, this.lastClickNode.id);
            if (currentExpand) {
              currentExpand.children = this.lastClickNode?.children;
            }
          }
          //end 如果当前展开了节点，那么节点展开状态保持不变

          this.treeData = res.data;

          if (this.currentNode?.id) {
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(
                `${this.currentNode.id}-${this.currentNode.isLeaf}`
              );

              // 这里应该要考虑递归，后面有空让 AI 来处理吧
              if (this.currentNode?.parentId) {
                const node = this.$refs.tree.getNode(`${this.currentNode.parentId}-${false}`);
                if (node) node.expand();
              }
            });
          }
          if (fn) {
            fn();
          }
        } else {
          window.localStorage.removeItem("currentTopoNode");
        }

        //保留展开状态
        this.$nextTick(() => {
          this.expandedTree.forEach((id) => {
            const node = this.$refs.tree.getNode(id);
            if (node) node.expand();
          });
        });
      });
    },

    treeFilterEmpty(resData) {
      // 过滤掉空的文件夹节点（没有子节点的非叶子节点）
      const filterEmptyFolders = (nodes) => {
        return nodes.filter((item) => {
          // 如果是拓扑图（叶子节点），保留
          if (item.isLeaf) {
            return true;
          }
          // 如果是文件夹但没有子节点，过滤掉
          else if (
            !item.isLeaf &&
            (!item.children || item.children.length === 0)
          ) {
            return false;
          }
          // 如果是文件夹且有子节点，递归处理子节点并保留
          else if (
            !item.isLeaf &&
            item.children &&
            item.children.length > 0
          ) {
            item.children = filterEmptyFolders(item.children);
            // 如果处理后子节点为空，则过滤掉该文件夹
            return item.children.length > 0;
          }
          // 其他情况保留
          return true;
        });
      };

      resData = filterEmptyFolders(resData);
      return resData;
      // 网段权限空文件夹不展示
    },

    //! 这个方法设计的，有点失败。谁维护，谁宽恕。
    openNameDialog(type, data = null, isEdit = false, confirmFn, ope, autoCloseAfterConfirm) {
      // if (!data && this.currentNode) {
      //   data = this.currentNode;
      // }
      this.$refs["AddTreeNode"].toggleVisible(
        type,
        data,
        isEdit,
        confirmFn,
        ope,
        autoCloseAfterConfirm
      );
    },

    createTreeNode(treeNode, type, isEdit) {
      let toRoot = false;
      if (treeNode.parentId === undefined) {
        treeNode.parentId = 0;
        toRoot = true;
      }
      const paramsTreeNode = { ...treeNode };
      // 当前有选中，则以选中节点开始新建子节点
      if (isEdit) {
        if (type === "文件夹") {
          editCategory(paramsTreeNode).then((res) => {
            if (res.status !== 200) {
              this.$errorTip(res.message);
            } else {
              this.$message.success("编辑成功");
            }
            this.getCategoryTree();
          });
        } else {
          editTopology(paramsTreeNode).then((res) => {
            if (res.status !== 200) {
              this.$errorTip(res.message);
            } else {
              this.$message.success("编辑成功");
            }
            this.getCategoryTree();
          });
        }
      } else {
        if (treeNode.id && !toRoot) {
          if (!treeNode.isLeaf) {
            // 节点为文件夹时
            if (type === "文件夹") {
              // 添加文件夹，parentId  为当前选中的 id
              paramsTreeNode.parentId = treeNode.id;
            } else {
              // 添加拓扑图, categoryId 为文件夹 id
              paramsTreeNode.categoryId = treeNode.id || 0;
            }
          } else {
            // 节点为拓扑图时
            if (type === "文件夹") {
              // 添加文件夹，parentId 为 当前选中的 parentId
              paramsTreeNode.parentId = treeNode.parentId;
            } else {
              // 添加拓扑图, categoryId 为节点的 parentId
              paramsTreeNode.categoryId = treeNode.parentId || 0;
            }
          }
          paramsTreeNode.sort = ++treeNode.sort;
        } else {
          paramsTreeNode.categoryId = 0;
          paramsTreeNode.sort = 0;
        }

        if (type === "文件夹") {
          addCategory({
            label: paramsTreeNode.label,
            parentId: paramsTreeNode.parentId,
            sort: paramsTreeNode.sort + 100,
          }).then((res) => {
            if (res.data === null) {
              // this.$message.error(res.message);
              this.$errorTip(res.message, {
                confirmFn: () => {
                  this.openNameDialog("文件夹", paramsTreeNode, false);
                },
              });
              return;
            } else {
              this.$message.success("创建成功");
            }
            this.getCategoryTree();
          });
        }

        if (type === "拓扑图") {
          addTopology({
            label: paramsTreeNode.label,
            categoryId: paramsTreeNode.categoryId,
            sort: paramsTreeNode.sort + 100,
          }).then((res) => {
            if (res.data === null) {
              // this.$message.error(res.message);
              this.$errorTip(res.message, {
                confirmFn: () => {
                  this.openNameDialog("拓扑图", paramsTreeNode, false);
                },
              });
              return;
            } else {
              this.$message.success("创建成功");
            }

            //新增拓扑图，新增完后定位到新增节点
            const addTreeNode = {
              id: res.data,
              isLeaf: true,
              parentId: paramsTreeNode.categoryId,
              sort: paramsTreeNode.sort + 100,
              label: paramsTreeNode.label,
              name: "",
            };

            this.$store.dispatch("user/getUserInfo").finally(() => {
              this.getCategoryTree(() => {
                setTimeout(() => {
                  if (this.$refs.tree) {
                    const createDomLeaf = Array.from(
                      this.$refs.tree.$el.getElementsByClassName(
                        "custom-tree-node"
                      )
                    );
                    const findNewTreeNodeDom = createDomLeaf.filter(
                      (item) =>
                        item.getAttribute("data-treeid") === `${res.data}-true`
                    );
                    if (findNewTreeNodeDom.length > 0) {
                      findNewTreeNodeDom[0].scrollIntoView({
                        block: "end",
                        inline: "nearest",
                      });
                    }
                  }
                }, 100);
              });
              this.nodeClick(addTreeNode);
            });
          });
        }
      }
    },

    operateClick(type, data) {
      switch (type) {
        case "add":
          this.clickAdd(data);
          break;
        case "rename":
          this.clickRename(data);
          break;
        case "copy":
          this.clickCopy(data);
          break;
        case "delete":
          this.clickDelete(data);
          break;
      }
    },

    clickAdd(data) {
      if (data.isLeaf) {
        this.openNameDialog("拓扑图", data, false);
      } else {
        this.openNameDialog("文件夹", data, false);
      }
    },

    clickRename(data) {
      if (data.isLeaf) {
        this.openNameDialog("拓扑图", data, true);
      } else {
        this.openNameDialog("文件夹", data, true);
      }
    },

    clickCopy(data) {
      const copyData = structuredClone(data);
      copyData.label = data.label + "_复制";
      this.openNameDialog(
        "拓扑图",
        copyData,
        true,
        (label) => {
          const params = {
            categoryId: data.parentId,
            id: data.id,
            label: label,
            sort: data.sort,
          };
          copyTopology(params).then((res) => {
            if (res.status !== 200) {
              this.$errorTip(res.message);
            } else {
              this.$message.success("复制成功");
              this.$refs["AddTreeNode"].toggleVisible(); // 关闭弹层
              this.$store
                .dispatch("user/getUserInfo")
                .finally(() => this.getCategoryTree());
            }
          });
        },
        "复制",
        false
      );
    },

    clickDelete(data) {
      if (data.children?.length > 0 && data.children.every(item => !item.isDevice)) {
        this.$message.error("当前文件夹下存在子级无法删除！");
        return;
      }
      this.$hiteConfirm("此操作将永久删除, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(async () => {
        // 删除拓扑图的成功回调
        const successCall = () => {
          this.$message({
            type: "success",
            message: "删除成功",
          });
          if (data.id === this.currentNode.id) {
            const result = getDefaultSelectNode({ root: this.treeData });
            this.nodeClick(result);
          }
        };
        // 删除子图
        if (data.name === "subnet") {
          try {
            let subnetId = null;
            const subnetData = await findSubnetId({
              pageNum: 1,
              pageSize: 15,
              filters: [
                {
                  column: "networkAddress",
                  type: "router",
                  comparison: "like",
                  params: data.label,
                  condition: "or",
                },
              ],
              order: "",
              sort: { column: "updatedTime", order: "desc" },
            });
            if (subnetData.data?.rows?.length === 1) {
              subnetId = subnetData.data.rows[0].id;
              deleteBySubnetId(subnetId).then((res) => {
                if (res.status === 200) {
                  // successCall();
                  deleteTopology([data.id]).then((res) => {
                    // 不管成功还是失败，都要去刷新树，这里有可能同步更快导致500
                    setTimeout(() => {
                      this.getCategoryTree(successCall);
                    }, 2000);
                  });
                }
              });
            }
          } catch (error) {
            console.error("api error", error);
          }
          return;
        }
        if (data.isLeaf) {
          deleteTopology([data.id]).then((res) => {
            this.getCategoryTree();
            if (res.status === 200) {
              successCall();
            } else {
              this.$errorTip(res.message);
            }
          });
        } else {
          // 删除文件夹
          deleteCategory([data.id]).then((res) => {
            this.getCategoryTree();
            if (res.status === 200) {
              successCall();
            } else {
              this.$error("删除失败", res);
            }
          });
        }
      });
    },

    searchTree(tree) {
      for (let i = 0; i < tree.length; i++) {
        const element = tree[i];
        if (element.isLeaf) {
          return element;
        } else if (element.children.length > 0) {
          const result = this.searchTree(element.children);
          return result;
        }
        return null;
      }
    },

    nodeClick(data) {
      if (data.isDevice) {
        this.$refs.tree.setCurrentKey(
          `${this.currentNode.id}-${this.currentNode.isLeaf}`
        );
        //to topo find
        const graph = this.getGraph().graph;
        if (graph) {
          if (this.lastFocus && !this.lastFocus.destroyed) {
            this.lastFocus.setState("selected", false);
          }
          const node = graph.findById(data.data.id);
          node.setState("selected", true);
          graph.focusItem(node);
          this.lastFocus = node;
        }
        return;
      }

      if (!data.isLeaf) {
        // 点击文件夹切换展开状态
        const currentState = this.$refs.tree.store.nodesMap[`${data.id}-${data.isLeaf}`].expanded;
        this.$refs.tree.store.nodesMap[`${data.id}-${data.isLeaf}`].expanded = !currentState;
        return;
      }

      this.currentNode = data;
      // 只写入需要的数据，不要无脑往storage丢东西
      window.localStorage.setItem(
        "currentTopoNode",
        JSON.stringify({
          id: data.id,
          isLeaf: data.isLeaf,
          parentId: data.parentId,
          sort: data.sort,
          label: data.label,
          name: data.name,
        })
      );

      this.$refs.tree.setCurrentKey(`${data.id}-${data.isLeaf}`);

      let isSubnet = false;
      if (this.currentNode.name === "subnet") {
        isSubnet = true;
      }
      // 更新拓扑图的逻辑
      this.$emit("changeCurrentTopo", {
        id: data.id,
        isSubnet: isSubnet,
        searchLabel: data.searchLabel,
        locationData: data.locationData,
      });
    },

    nodeDrop(draggingNode, lastNode, type, event) {
      const { id, label, parentId, sort, isLeaf, categoryId } =
        draggingNode.data;

      const params = {
        id,
        label,
        parentId,
        sort,
      };

      const result = [];
      const resortTree = (branch, parentId) => {
        branch.forEach((item, index) => {
          if (item.children && item.children.length > 0) {
            resortTree(item.children, item.id);
          }
          const treeId = `${item.id}-${item.isLeaf}`;
          if (
            item.children?.length === 0 &&
            item.isLeaf === false &&
            this.expandedTree.includes(treeId)
          ) {
            this.expandedTree = this.expandedTree.filter(
              (item) => item != treeId
            );
          }
          const { id, isLeaf } = item;
          result.push({
            id,
            isLeaf,
            sort: index,
            parentId,
          });
        });
      };
      resortTree(this.treeData, 0);

      categorySort(result).then((res) => {
        this.getCategoryTree();
      });
    },

    nodeExpand(data) {
      const id = `${data.id}-${data.isLeaf}`;
      // 只记录根节点
      if (!this.expandedTree.includes(id) && data.parentId === 0) {
        this.expandedTree.push(id);
      }
    },

    nodeCollapse(data) {
      const id = `${data.id}-${data.isLeaf}`;
      this.expandedTree = this.expandedTree.filter((item) => {
        return item !== id;
      });
    },

    allowDrag(node) {
      if (node.data.name === "subnet") {
        return false;
      }
      if (node.parent && node.parent.data.name === "subnet") {
        return false;
      }
      return true;
    },

    changeSearch() {
      this.$refs.tree.filter(this.filterText);
    },

    getNumber(alarmCount, level) {
      if (!alarmCount) {
        return;
      }
      let num = 0;
      const result = alarmCount.filter((item) => item.level === level);
      if (result.length > 0) {
        num = result[0].count;
      } else {
        num = 0;
      }

      if (isNaN(num)) {
        return 0;
      }
      if (num > 99) {
        return 99;
      }
      return num;
    },

    hasSubnetAuth() {
      return (
        this.$store.getters.roles.includes("subnetTopology") ||
        (this.$store.getters.userInfo.type == "1" && this.hasSubnetTopology)
      );
    },

    getCustomTreeNode(data) {
      let className = "";
      if (!data.isLeaf) {
        className += "is-not-leaf";
      }
      if (
        this.$$hiteConfig.topo.config.topoTree.treeWidth > 280 &&
        data.isLeaf
      ) {
        className += "thales-width";
      }
      return className;
    },
    findNodeByTreeId(treeData, treeId) {
      for (let i = 0; i < treeData.length; i++) {
        const node = treeData[i];

        // 检查当前节点是否匹配
        if (node.id === treeId && node.isLeaf) {
          return node;
        }
        // 如果有子节点，则递归查找
        if (node.children && node.children.length > 0) {
          const found = this.findNodeByTreeId(node.children, treeId);
          if (found) {
            return found;
          }
        }
      }
      return null;
    },
    renderDevice({nodes = [], treeId}) {
      // 假设你想根据 treeId 查找节点
      const targetNode = this.findNodeByTreeId(this.treeData, treeId);

      if (this.lastClickNode) {
        this.lastClickNode.children = [];
        this.toggleTreeNodeLeafIcon().hide();
      }
      if (targetNode?.isLeaf) {
        targetNode.children = nodes.map((item) => {
          if (item.resourceId && !item.config.hasDeleted) {
            let img = '/ops/api/v1/icon/download/' + item.img;
            return {
              id: item.resourceId,
              label: item.config?.resourceInfo?.label || item.ip,
              img,
              data: item,
              isDevice: true,
            };
          }
        }).filter(item => item);

        this.toggleTreeNodeLeafIcon(targetNode, nodes).show();

        this.lastClickNode = targetNode;
      }
    },
    toggleTreeNodeLeafIcon(targetNode, nodes) {
      // 递归遍历DOM树查找元素的函数
      const findElementInDOMTree = (rootElement, treeId) => {
        // 检查当前节点
        if (rootElement.getAttribute && rootElement.getAttribute('data-treeid') === treeId) {
          return rootElement;
        }

        // 递归检查子节点
        if (rootElement.children && rootElement.children.length > 0) {
          for (let i = 0; i < rootElement.children.length; i++) {
            const foundElement = findElementInDOMTree(rootElement.children[i], treeId);
            if (foundElement) {
              return foundElement;
            }
          }
        }

        return null;
      };

      return {
        show: () => {
          const treeDom = this.$refs.tree.$el;
          const modifyDom = findElementInDOMTree(treeDom, targetNode.treeId);
          if (nodes.length > 0 && modifyDom) {
            // 添加左侧目录小三角
            modifyDom.previousElementSibling.classList.remove('is-leaf')
          }
        },
        hide: () => {
          const treeDom = this.$refs.tree.$el;
          const modifyDom = findElementInDOMTree(treeDom, this.lastClickNode.treeId);
          // 移除左侧目录小三角
          if (modifyDom) {
            modifyDom.previousElementSibling.classList.add('is-leaf')
          }
        }
      }
    }
  },
};
</script>

<style lang="scss" scoped>
.tree-menu-container {
  padding-top: 8px;
  padding-right: 4px;
  overflow: auto;
  width: 100%;
  height: 100%;
  flex-shrink: 0;
  // border-right: 1px solid #d9d9d9;
  // border-right: 1px solid var(--leftside-body-border-color);
  background-color: var(--left-menu-bg);
  .search-panel {
    position: relative;
    width: calc(100% - 36px);
  }
  .tree-search {
    // width: 212px;
    margin-bottom: 8px;
  }
  .hite-iconfont {
    width: 18px;
    height: 18px;
  }
  .add-operate-icon {
    position: absolute;
    right: -44px;
    padding: 2px;
    border: 1px solid var(--basic-border-color);
    margin-right: 8px;
    width: 32px;
    height: 32px;
    text-align: center;
    line-height: 36px;
    cursor: pointer;
    background: var(--left-menu-bg);
    border-radius: 4px;
    .hite-iconfont {
      width: 22px;
      height: 22px;
    }
  }
  .item-ope {
    // display: none;
    display: inline-block;
    position: relative;
    top: 2px;
    left: -4px;
    visibility: hidden;
  }
  .menu-tree {
    ::v-deep .el-tree-node__content {
      width: 100%;
    }
    .custom-tree-node {
      font-size: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-right: 6px;
      height: 32px;
      line-height: 32px;
      width: 88%;
      position: relative;
      &.thales-width {
        width: 100%;
      }
      &:hover {
        .node-operate {
          display: block;
          .item-ope {
            // display: inline-block;
            visibility: visible;
          }
        }
      }
    }

    .node-icon {
      flex: 1;
      display: flex;
      align-items: center;
      overflow: hidden;
      height: 32px;
      line-height: 32px;
      .label-text {
        flex: 1;
        overflow: hidden;
        // position: relative;
        // width: 150px;
        // display: inline-block;
        // text-overflow: ellipsis;
        // line-height: 33px;
        // padding-right: 18px;

        &.width150 {
          width: 100px;
        }
      }
      .tooltip-label {
        display: block;
        width: 100%;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        &.is-thales {
          width: calc(100% - 246px);
        }
      }
      .img {
        margin-right: 4px;
        height: 18px;
      }
    }
    .node-operate {
      // min-width: 226px;
      position: relative;
      display: block;
      position: absolute;
      top: 0px;
      right: 0;
      // width: 90px;
      text-align: right;
      height: 32px;
      line-height: 32px;
      .ring {
        position: relative;
        top: -2px;
        // left: -20px;
        display: inline-block;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: #2d9eed;
        color: #fff;
        font-size: 10px;
        line-height: 17px;
        text-align: center;
      }
      .level-dot-panel {
        display: inline-block;
        position: absolute;
        top: 1px;
        right: 75px;
      }
      .level-dot {
        margin-right: 2px;
        display: inline-block;
        width: 22px;
        height: 16px;
        border-radius: 4px;
        line-height: 17px;
        text-align: center;
        .font {
          font-size: 14px;
          display: block;
        }
      }
    }
  }
}
.popover-menu {
  margin: 0;
  padding: 0;
  cursor: pointer;
  .menu-item {
    margin: 2px;
    padding-left: 12px;
    height: 34px;
    line-height: 34px;
    &:hover {
      // background: #cde2f8;
      background: rgba(20, 123, 244, 0.2);
      color: #46a0fc;
    }
    .hite-iconfont {
      width: 18px;
      height: 18px;
      vertical-align: text-bottom;
    }
  }
}
</style>

<style lang="scss">
.left-tree-list {
}
.el-popover {
  padding: 2px;
  min-width: 126px;
}
.popover-operate {
  margin: 0;
  padding: 0;
  .pop-item {
    margin: 0;
    padding: 0;
    padding-left: 12px;
    width: 126px;
    height: 34px;
    line-height: 34px;
    cursor: pointer;
    &:hover {
      background: rgba(20, 123, 244, 0.2);
      color: #46a0fc;
    }
  }
}
</style>
