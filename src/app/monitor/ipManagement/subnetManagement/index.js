import { getArray, getObject, getNumber } from "@/utils/index.js";
import { levelOrderTraversal } from "@/utils/tree";
import {
  querySubnet,
  querySubnetResources,
  changeNodeVisible,
} from "./utils/request";
import SubnetTable from "./components/subnetTable/index.vue";
import SubnetCTabs from "./components/subnetCTabs/index.vue";
import SubnetCList from "./components/subnetCList/index.vue";
import HiddenSwitch from "./components/hiddenSwitch/index.vue";
import AllSubnetPage from "./components/allSubnetPage/index.vue";

import { ALL, HIDDEN } from "./components/hiddenSwitch/utils/constant";
import { getIsSubnetDisplayName, setSubnetIsDisplayName } from "./utils/index";

export default {
  name: "SubnetManagement",
  components: { SubnetTable, SubnetCTabs, SubnetCList, HiddenSwitch, AllSubnetPage },
  data() {
    return {
      hiddenSwitchVal: HIDDEN,
      isDisplayName: getIsSubnetDisplayName(),
      filterText: "", // text to filter tree
      tree: [],
      // 选中的节点
      selectedData: null,
      // map 资源库中子网的resourceId -> resourceObject
      subnetResourceMap: new Map(),
      treeLoading: false,
      showSubnetSum: false,
    };
  },
  computed: {
    // 是否是子网C 叶子节点
    ifSubnetCLeaf() {
      const data = getObject(this.selectedData);
      const children = getArray(data.children);
      const ifSubnetCLeaf =
        this.selectedData && children.length === 0 && data.id !== -1;
      return ifSubnetCLeaf;
    },
    // 是否是子网C 非叶子节点
    ifSubnetC() {
      const data = getObject(this.selectedData);
      const children = getArray(data.children);
      const ifSubnetC =
        this.selectedData &&
        children.length > 0 &&
        data.id !== -1 &&
        data.id != null;
      return ifSubnetC;
    },
  },
  watch: {
    filterText(val) {
      this.filterTree(val);
    },
    isDisplayName(val) {
      setSubnetIsDisplayName(val);
    },
  },
  created() {
    this.refresh();
  },
  activated() {
    this.refresh();
  },
  methods: {
    async querySubnet() {
      const { tree } = await querySubnet({
        vm: this,
        hide: this.hiddenSwitchVal,
      });

      this.tree = tree;
    },
    // 请求资源库中的子网数据
    async querySubnetResources() {
      const { list } = await querySubnetResources();
      this.subnetResourceMap = new Map();

      list.forEach((item) => {
        const { id } = item;
        this.subnetResourceMap.set(id, item);
      });
    },
    // 在子网节点上添加label
    hangLabelOnTree() {
      levelOrderTraversal({
        root: this.tree,
        cb: ({ node }) => {
          const { resourceId } = node;
          const resource = this.subnetResourceMap.get(resourceId);

          if (!resource) return;
          node.label = resource.label;
        },
      });

      this.tree = [...this.tree];
    },
    // 树节点的内容区的渲染
    renderContent(h, { data }) {
      // 是否是 “IP汇总”
      const ifTotal = data.id === -1;
      const isShowAll = this.hiddenSwitchVal === ALL;
      const isShowBtns = isShowAll && !ifTotal;
      const onlineCount = getNumber(data.onlineCount);
      // 是否大于0
      const isGreaterThan0 = onlineCount > 0;
      const isShowLabel = this.isDisplayName && data.label;
      const displayLabel = `${data.subnet}${
        isShowLabel ? ` (${data.label})` : ""
      }`;

      return (
        <div class="custom-tree-node">
          <div class="label-icon" title={displayLabel}>
            {displayLabel}
          </div>

          {!ifTotal && isGreaterThan0 ? (
            <span class="count-wrapper">
              <svg-icon class="online-count" icon-class="subnet-online" />
              <div class="number">{onlineCount}</div>
            </span>
          ) : null}

          {isShowBtns ? (
            <span class="node-btns">
              {data.hide ? (
                <i
                  class="iconfont"
                  style="font-size: 16px; color: #39adff"
                  on-click={(e) => this.changeNodeVisible({ e, data })}
                  title="解除隐藏"
                >
                  &#xe6e8;
                </i>
              ) : (
                <i
                  class="iconfont"
                  style="font-size: 16px; color: #39adff"
                  on-click={(e) => this.changeNodeVisible({ e, data })}
                  title="隐藏"
                >
                  &#xe6e9;
                </i>
              )}
            </span>
          ) : null}
        </div>
      );
    },
    nodeClick(data) {
      if (!data) return;

      this.selectedData = null;
      this.$nextTick(() => {
        this.selectedData = data;
      });
      this.showSubnetSum = false;
    },
    async changeNodeVisible({ e, data }) {
      e.stopPropagation();
      e.preventDefault();

      this.treeLoading = true;

      const { id, hide } = data;
      const newHide = !hide;
      const { success, message } = await changeNodeVisible({
        data: { id, params: { hide: newHide } },
      });

      this.treeLoading = false;

      if (success) {
        this.refresh();
        const msg = newHide ? "隐藏成功" : "解除隐藏成功";
        this.$success(msg);
      } else {
        this.$errorTip(message);
      }
    },

    toggleSubnetSum() {
      this.setCurrentNode(this.tree[0]);
      this.showSubnetSum = true;
    },

    setCurrentNode(node) {
      this.$refs.tree.setCurrentKey(node.id);
      this.nodeClick(node);
    },
    clickSubnetTitle(data) {
      const { row } = data;

      const node = { ...row, label: row.subnet };
      this.setCurrentNode(node);
    },
    filterTree(val) {
      this.$refs.tree.filter(val);
    },
    handleHiddenChange() {
      this.refresh();
    },
    refresh() {
      const promList = [];

      promList.push(this.querySubnet());
      promList.push(this.querySubnetResources());

      Promise.all(promList).then(() => {
        // 挂载label
        this.hangLabelOnTree();

        // 当前选中节点，在新树中是否存在
        let nodeOnTheTree = null;

        if (this.selectedData) {
          levelOrderTraversal({
            root: this.tree,
            cb: ({ node }) => {
              const { id } = node;
              const ifFinded = id === this.selectedData.id;

              if (ifFinded) {
                nodeOnTheTree = node;
              }

              return ifFinded;
            },
          });
        }

        // 刷新时判断当前节点是否还在树上
        if (nodeOnTheTree) {
          // 在树上重新设置一下选中
          this.$refs.tree.setCurrentKey(nodeOnTheTree.id);

          // 刷新子组件
          if (this.ifSubnetCLeaf) {
            this.$refs.subnetCTabs.reload();
          } else if (this.ifSubnetC) {
            this.$refs.subnetCList.reload();
          } else {
            if (this.showSubnetSum) {
              this.$refs.subnetTable.reload();
            } else {
              this.$refs.allSubnetPage.reload();
            }
          }
        } else {
          // 不存在设置第一个节点
          const firstNode = this.tree[0];
          this.setCurrentNode(firstNode);
        }

        if (this.filterText) {
          this.$nextTick(() => {
            this.filterTree(this.filterText);
          });
        }
      });
    },
  },
};
