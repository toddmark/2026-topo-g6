import formService from "@/api/form/formService";
import formDataService from "@/api/form/formDataService.js";

export default {
  props: {
    meta: {
      type: String,
      require: false,
    },
    ignore: {
      require: false,
      default: "Subnet,device",
    },
    multiple: {
      require: false,
      default: false,
    },
    filters: {
      required: false,
    },
    readonly: {
      type: Boolean,
      default: false,
    },
    selected: {
      type: Array,
      default: () => [],
    },
  },

  data() {
    return {
      ids: {},
      formName: "",
      form: null,
      config: {},
      page: [],
      item: null,
      first: false,
    };
  },
  created() {
    let meta = this.meta;
    if (meta == null || meta == "") {
      meta = "Resource";
    }
    let formName = this.__getMetaForm(meta, "RESOURCE", "config");
    if (formName == null || formName == "") {
      return;
    }
    this.formName = formName;
    formService
      .get(this.formName)
      .then((res) => {
        if (res.status == 200) {
          this.form = res.data;
          this.config = this.__parseTableConfig(this.form.tableConfig, {});
          if (this.multiple) {
            this.config.selectMode = "multi";
          } else {
            this.config.selectMode = "single";
          }
          this.$refs.table.reloadData();
        } else {
          this.$error("加载表单失败", res);
        }
      })
      .catch((err) => {
        this.$error("加载表单失败", err);
      });
  },
  watch: {},
  methods: {
    loadPage(config) {
      let model = JSON.parse(JSON.stringify(config));
      let filters = [];

      if (this.selected != null) {
        if (Array.isArray(this.selected)) {
          if (this.selected.length > 0) {
            filters.push(
              this.__newFilter({
                column: "id",
                comparison: "N_I",
                params: this.selected,
              })
            );
          }
        } else {
          filters.push(
            this.__newFilter({
              column: "id",
              comparison: "N_I",
              params: [this.selected],
            })
          );
        }
      }
      if (this.ignore != null && this.ignore.length > 0) {
        filters.push(
          this.__newFilter({
            column: "metaClass",
            comparison: "N_I",
            params: this.ignore,
          })
        );
      }

      if (this.filters != null) {
        if (Array.isArray(this.filters)) {
          for (let f of this.filters) {
            f.condition = "AND";
            filters.push(f);
          }
        } else {
          filters.push(this.filters);
        }
      }
      if (filters.length > 0) {
        model.filters = this.__andFilters(model.filters, filters);
      }

      this.page = [];
      formDataService.page(this.formName, model, this.meta).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.config.total = res.data.total;
          this.item = null;
        } else {
          this.$error("读取失败", res.message);
        }
      });
    },
    selectionChange(val) {
      this.$emit("selectionChange", val);
    },
  },
};
