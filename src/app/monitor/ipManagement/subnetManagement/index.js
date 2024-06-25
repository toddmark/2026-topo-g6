import ipManagementService from "@/api/monitor/ipManagementService.js";
import { markNodeLevel, levelOrderTraversal } from "@/utils/tree";
import { getArray } from "@/utils/index.js";
import { getGroupName } from "./utils/index";

export default {
  name: "subnetManagement",
  components: {},
  data() {
    const groupName = getGroupName();

    return {
      // 关键字
      filterText: "",
      // 左侧树
      treeData: [],
      // 选中的节点
      selectedData: null,
      // 默认属性
      defaultProps: {
        children: "children",
        label: "subnet",
      },
      // 子网tab
      subNetsTab: [],
      // 选中子网
      selectedSubNetName: null,
      ipList: [],
      counts: {
        online: 0,
        offline: 0,
        unknown: 0,
        unused: 0,
      },
      ONLINE_STATUS: "1",
      OFFLINE_STATUS: "0",
      UNUSED_STATUS: "2",
      groupName,
    };
  },
  computed: {
    rate() {
      const { online, offline, unknown, unused } = this.counts;
      const total = online + offline + unknown + unused;
      const rate = {};

      if (total > 0) {
        rate.online = online / total;
        rate.offline = offline / total;
        rate.onlinePercent = `${rate.online * 100}%`;
        rate.offlinePercent = `${(rate.offline + rate.online) * 100}%`;
        const onlineFixed = (rate.online * 100).toFixed(1);
        rate.onlinePercentToFixed = `${Number(onlineFixed)}%`;
      } else {
        rate.online = 0;
        rate.offline = 0;
        rate.onlinePercent = `0%`;
        rate.offlinePercent = `0%`;
        rate.onlinePercentToFixed = `0%`;
      }

      return rate;
    },
    subNetPrefix() {
      if (!this.selectedSubNetName) return "";

      const flag = ".0/";
      const flagIndex = this.selectedSubNetName.indexOf(flag);

      if (flagIndex > -1) {
        return this.selectedSubNetName.slice(0, flagIndex);
      } else {
        return "";
      }
    },
    subNetGroup() {
      return this.groupName.map((item) => {
        const { start, end } = item;

        return {
          label: `${this.subNetPrefix}.${start}-${end}`,
          id: `${start}-${end}`,
        };
      });
    },
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  created() {
    this.init();
  },
  methods: {
    // 初始化
    init({ selectedKey } = {}) {
      // 查询初始数据
      return this.getTree().then(() => {
        // 查询节点信息，并选中
        return this.getInfoAndSelect({ selectedKey });
      });
    },
    // 查询树
    getTree() {
      return ipManagementService.querySubnet().then((res) => {
        if (res.status === 200) {
          const data = getArray(res.data);
          this.treeData = markNodeLevel({ root: data });
          return this.treeData;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },
    // 获取节点信息，并选中节点
    // selectedKey：选中节点的key
    getInfoAndSelect({ selectedKey } = {}) {
      return new Promise((resolve, reject) => {
        selectedKey = selectedKey ? selectedKey : this.treeData[0]?.subnet;

        let selectedData = null;

        levelOrderTraversal({
          root: this.treeData,
          cb: ({ node }) => {
            const { subnet } = node;
            const ifFinded = subnet === selectedKey;

            if (ifFinded) {
              selectedData = node;
            }

            return ifFinded;
          },
        });

        // 如果没有找到selectedData，使用树中的第一个节点
        selectedData = selectedData ? selectedData : this.treeData[0];

        if (selectedData) {
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.selectedData.subnet);
          });
          this.nodeClick(selectedData);
        }

        resolve(selectedData);
      });
    },
    nodeClick(data) {
      this.selectedData = data;

      this.subNetsTab = data.splitSubnetList;
      this.selectedSubNetName = this.subNetsTab[0] || "";
      this.subnetTabClick();
    },
    // 树节点的内容区的渲染
    renderContent(h, { node, data, store }) {
      return (
        <div class="custom-tree-node">
          <div class="label-icon">{data.subnet}</div>
        </div>
      );
    },
    subnetTabClick() {
      const { selectedSubNetName } = this;

      ipManagementService
        .querySubnetIp({ subnet: selectedSubNetName })
        .then((res) => {
          if (res.status === 200) {
            const data = getArray(res.data);
            const counts = { online: 0, offline: 0, unknown: 0, unused: 0 };
            data.forEach((item, index) => {
              const ifStartOrEnd = [0, 255].includes(index);

              if (ifStartOrEnd) {
                item.disabled = true;
              } else {
                item.disabled = ![
                  this.ONLINE_STATUS,
                  this.OFFLINE_STATUS,
                ].includes(item.ipStatus);

                if (item.ipStatus === this.ONLINE_STATUS) {
                  counts.online++;
                } else if (item.ipStatus === this.OFFLINE_STATUS) {
                  counts.offline++;
                } else if (item.ipStatus === this.UNUSED_STATUS) {
                  counts.unused++;
                } else {
                  counts.unknown++;
                }
              }
            });
            this.ipList = data;
            this.counts = counts;
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message);
          }
        })
        .finally(() => {});
    },
    refresh() {
      this.init({ selectedKey: this.selectedData.subnet });
    },
    getItemClass(item) {
      return {
        "ip-address-status-item-online": item.ipStatus === this.ONLINE_STATUS,
        "ip-address-status-item-offline": item.ipStatus === this.OFFLINE_STATUS,
        "ip-address-status-item-unknown": ![
          this.ONLINE_STATUS,
          this.OFFLINE_STATUS,
          this.UNUSED_STATUS,
        ].includes(item.ipStatus),
      };
    },
    getItemWhitelistedClass(item) {
      const className = [];
      const { whitelisted, ipStatus } = item;

      if (whitelisted) {
        if (ipStatus === this.ONLINE_STATUS) {
          className.push("ip-address-status-item-online-whitelisted");
        } else if (ipStatus === this.OFFLINE_STATUS) {
          className.push("ip-address-status-item-offline-whitelisted");
        } else if (
          ![
            this.ONLINE_STATUS,
            this.OFFLINE_STATUS,
            this.UNUSED_STATUS,
          ].includes(ipStatus)
        ) {
          className.push("ip-address-status-item-unknown-whitelisted");
        }
      }

      return className;
    },
  },
};
