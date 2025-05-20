import DeviceControlVue from "@/app/components/DeviceControl/index.vue";
import { queryHosts, queryTableConfig, queryPage } from "./utils/request";

export default {
  name: "MonitorDevice",
  components: { DeviceControlVue },
  data() {
    const defaultMeta = "switch";

    return {
      metaClass: defaultMeta,
      formName: this.__getMetaForm(defaultMeta, "RESOURCE", "config"),
      tableConfig: null,
      page: [],
      hosts: {},
    };
  },
  async created() {
    const promList = [];

    promList.push(this.queryHosts());
    promList.push(this.queryTableConfig());

    const resultList = await Promise.all(promList);
    const allSusscess = resultList.every((item) => item.result);

    if (allSusscess) {
      this.refresh();
    }
  },
  methods: {
    async queryHosts() {
      const { result, hosts } = await queryHosts();

      if (result) {
        this.hosts = hosts;
      }

      return { result };
    },
    async queryTableConfig() {
      const { result, tableConfig } = await queryTableConfig({
        vm: this,
        formName: this.formName,
      });

      if (result) {
        this.tableConfig = tableConfig;
      }

      return { result };
    },
    refresh() {
      this.$refs.table.reloadData();
    },
    async loadPage(model) {
      model = JSON.parse(JSON.stringify(model));

      model.filters = this.__andFilter(model.filters, {
        column: "metaClass",
        comparison: "IN",
        params: [
          "hirschmann",
          "hiscom",
          "moxa_switch",
          "kyland",
          "3onedata",
          "cisco",
          "fiberroad"
        ],
      });

      const { result, message, page, total } = await queryPage({
        formName: this.formName,
        model,
        metaClass: this.metaClass,
      });

      if (result) {
        page.forEach((p) => {
          const ifHasHostId =
            Object.hasOwn(p, "hostId") && p.hostId != null && p.hostId !== "";

          if (ifHasHostId) {
            if (Object.hasOwn(this.hosts, p.hostId)) {
              this.$set(p, "hostLabel", this.hosts[p.hostId].label);
              this.$set(p, "hostMetaClass", this.hosts[p.hostId].metaClass);
            }
          }
        });

        this.page = page;
        this.tableConfig.total = total;
      } else {
        this.$errorTip(`数据读取失败:${message}`);
      }
    },
    getWorkingStateColor(status) {
      if (status === "online") {
        return "online-color";
      } else if (status === "offline") {
        return "offline-color";
      } else {
        return "unknown-color";
      }
    },
    handleHostClick({ data }) {
      this.$toPage({
        name: "resourceView",
        params: {
          meta: data.row.hostMetaClass,
          template: "resource",
          id: data.row.hostId,
        },
      });
    },
    handleCtrlDevice(row) {
      row = { ...row, resourceClass: row.metaClass, resourceId: row.id };
      this.$refs.deviceControl.showDialog(row);
    },
  },
};
