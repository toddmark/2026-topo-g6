import LeftRightTemplate from '@/components/template/left-right-template';
import resourceService from '@/api/cmdb/resourceService.js';
import formService from '@/api/form/formService.js';
import formDataService from "@/api/form/formDataService.js";
import formUtils from "@/app/form/service/formUtils";

export default {
  props: {
  },
  components: {
    LeftRightTemplate
  },
  computed: {
  },
  created() {
  },
  mounted() {
    resourceService.tree().then(res => {
      if (res.status == 200) {
        if (res.data != null && res.data.length > 0) {
          let tree = res.data[0];
          this.metaTree = tree.children;
          this.current = this.metaTree[0].name;
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.current);
          });
        }
      } else {
        this.$message.error(res.message);
      }
    }).catch(err => {
    })
  },
  data() {
    return {
      treeProps: { children: 'children', label: (data) => { return data.label + " (" + data.count + ")" } },
      metaTree: null,
      tableLoaded: false,
      current: "",
      formName: "",
      page: [],
      tableConfig: {}
    }
  },
  methods: {
    metaChange(data) {
      this.current = data.name;
    },
    loadPage(model) {
      formDataService.page(this.formName, this.current, model).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error("数据读取失败:" + res.message);
        }
      }).catch(err => {
        this.$message.error("数据读取失败:" + err);
      });
    },
    rowAction(row, index, action) {
      if (action == "config") {
        this.goConfig(row);
      }
    },
    goConfig(row) {
      this.$toPage({ name: "resourceView", params: { id: row.id, meta: row.metaClass}});
    },
  },
  watch: {
    current(val) {
      this.$nextTick(() => {
        let data = this.$refs.tree.getCurrentNode();
        let node = this.$refs.tree.getNode(data);
        if (node != null) {
          this.formName = formUtils.getMetaForm("resource", node.data.name, "performance");
          this.tableLoaded = false;
          formService.get(this.formName).then(res => {
            if (res.status == 200) {
              let operation = {
                actions: [
                  { name: "config", label: "查看资源", icon: "setting", isPermission: 'false', act: this.rowAction }]
              };
              this.tableConfig = formUtils.parsePageConfig(res.data.tableConfig, operation);
              this.tableLoaded = true;
            }
          }).catch(err => {
            console.log(err);
          })
        }
      });
    },
  }
};