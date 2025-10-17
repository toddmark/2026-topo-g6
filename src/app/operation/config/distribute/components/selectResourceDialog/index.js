import formDataService from "@/api/form/formDataService.js";
import resourceMeta from "@/app/components/meta/resource/index.vue";
import RequestQueue from "@/utils/requestQueue";
import {
  getResourceColumns,
  getSelectedResourceIdList,
  querySelectedCredential,
} from "./utils/request";
import { getTableConfig } from "./utils/config";

export default {
  name: "SelectResourceDialog",
  components: { resourceMeta },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    selectedIds: {
      type: Array,
      default: () => [],
    },
    selectedMetaClass: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      loading: false,
      confirmBtnLoading: false,
      config: getTableConfig(),
      page: [],
      metaClass: this.selectedMetaClass,
      requestQueueIns: new RequestQueue({ concurrency: 6 }),
    };
  },
  created() {
    this.init();
  },
  beforeDestroy() {
    this.requestQueueIns.resetQueue();
  },
  methods: {
    async init() {
      const meta = "Resource";
      const formName = this.__getMetaForm(meta, "RESOURCE", "config");

      this.loading = true;

      const { success, config, message } = await getResourceColumns({
        vm: this,
        formName,
        currentSelectedResourceIds: this.selectedIds,
      });

      this.loading = false;

      if (!success) {
        this.$error(message);
        return;
      }

      this.config.columns = config.columns.map((column) => {
        if (column.name === "metaClass") {
          column.search = false;
        }

        return column;
      });
    },
    loadPage(config) {
      let model = JSON.parse(JSON.stringify(config));
      let meta = "network";
      let formName = this.__getMetaForm(meta, "RESOURCE", "config");
      if (formName == null || formName == "") {
        return;
      }

      model.filters = this.__andFilter(model.filters, {
        column: "id",
        comparison: "N_I",
        params: this.selectedIds,
      });

      model.filters = this.__andFilter(model.filters, {
        column: "metaClass",
        comparison: "EQ",
        params: this.metaClass,
      });

      formDataService.page(formName, model, meta).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.config.total = res.data.total;
        } else {
          this.$error("读取失败", res.message);
        }
      });
    },

    handleResourceMetaChange(val) {
      if (this.selectedMetaClass && this.selectedMetaClass != val) {
        this.$warn("仅限同一资源类型，不支持跨资源类型选择");
        this.$nextTick(() => {
          this.metaClass = this.selectedMetaClass;
        });
      } else {
        this.$refs.resourceTableInDialog.reloadData();
      }
    },
    afterFilteredTree({ firstLeafNode }) {
      if (firstLeafNode == null) return;

      if (this.selectedMetaClass) {
        this.metaClass = this.selectedMetaClass;
      } else {
        this.metaClass = firstLeafNode.name;
      }
    },
    addCredentials(args = {}) {
      return new Promise(async (resolve) => {
        const { selection = [] } = args;

        // 计数，响应的测试
        let responsedCount = 0;

        selection.forEach((item, index) => {
          const requestPromiseFactory = async () => {
            const { metaClass, id, ip } = item;
            const { success, selectedCredential, message } =
              await querySelectedCredential({ resourceId: id, ip, metaClass });

            if (success) {
              item.selectedCredential = selectedCredential;
            } else {
              console.log(message);
            }

            ++responsedCount;
            const total = selection.length;

            // 执行到最后一个
            if (responsedCount === total) {
              resolve();
            }
          };

          this.requestQueueIns.enqueue(requestPromiseFactory);
        });
      });
    },
    async confirmSelect() {
      let selection = this.$refs.resourceTableInDialog
        .getSelection()
        .map((item) => {
          item.resourceLabel = item.label;
          return item;
        });

      if (selection.length === 0) {
        return this.$message.warning("请选择资源");
      }

      this.confirmBtnLoading = true;
      const { selectedResourceIdList } = await getSelectedResourceIdList();
      const backupResourceMap = selectedResourceIdList.reduce(
        (idMap, resourceId) => {
          idMap.set(resourceId, true);
          return idMap;
        },
        new Map()
      );

      selection = selection.map((item) => {
        if (backupResourceMap.has(item.id)) {
          item._hasBackupTask = true;
        }

        return item;
      });

      await this.addCredentials({ selection });

      this.confirmBtnLoading = false;

      this.$emit("confirm", { selection });

      this.close();
    },
    close() {
      this.$emit("close");
    },
  },
};
