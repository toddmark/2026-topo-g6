import metaService from "@/api/cmdb/metaService";
import resourceHealthSettingService from "@/api/monitor/resourceHealthSettingService";
import healthDevSettingService from "@/api/operation/healthDevSettingService";
import { filterTree, findNodeByLevelOrder } from "@/utils/tree";
// import './mock.js';

export default {
  name: 'resourceHealthSettings',
  components: {},
  data() {
    return {
      loading: false,
      filterText: '',
      treeData: [],
      settings: {
        customEffect: false,
        config: {
          normal: [],
          warning: [],
          critical: [],
          unknown: [],
          offline: []
        }
      },
      currentTypeName: null,
      // categoryList:[{label:"正常",value:"normal"},{label:"警告",value:"warning"},{label:"严重",value:"critical"},{label:"未知",value:"unknown"},{label:"离线",value:"offline"}]
      categoryList: this.$store.getters.dictionaryInfo['resource_fitness_status'].options
    }
  },
  mounted() {

  },
  computed: {
    isTopType() {
      return ["network", "host","Link", "middleware", "database"].includes(this.currentTypeName);
    },
    customEffectOptions() {
      const options = [];

      // snmpDevice暂时不支持继承父级定义
      if (this.currentTypeName !== "snmpDevice") {
        options.push({value:false, label:'继承父级定义'});
      }

      options.push({value:true, label:'自定义'});

      return options;
    },
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  created() {
    metaService.getResourceTree().then(res => {
      if (res.status === 200) {
        const excludeMetaClasses = [
          "terminal",
          "Subnet",
          "device",
        ];

        this.treeData = filterTree({
          root: res.data.children,
          condition: ({ node }) => {
            return node.name && !excludeMetaClasses.includes(node.name);
          },
        });

        const snmpDeviceNode = findNodeByLevelOrder({
          root: res.data.children,
          condition: ({ node }) => node.name === "snmpDevice",
        });
        // 将snmpDeviceNode添加到treeData中
        if (snmpDeviceNode) {
          this.treeData.push(snmpDeviceNode);
        }

        this.loadSettings(this.treeData[0].name).then(() => {
          this.$nextTick(() => {
            this.$watchPropsChange(['settings'])
          })
        });
      } else {
        this.$errorTip(res.message)
      }
    })
  },
  methods: {
    typeChange(data) {
      if (this.unsave) {
        this.$hiteConfirm('有数据未保存，要继续吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.loadSettings(data.name)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.currentTypeName);
          })
        })
      } else if (data.name !== this.currentTypeName) {
        this.loadSettings(data.name)
      }
    },
    loadSettings(name) {
      this.loading = true;
      this.currentTypeName = name;
      this.$nextTick(() => {
        this.$refs.tree.setCurrentKey(name);
      });
      return resourceHealthSettingService.getSettings(name).then(settingsRes => {
        if (settingsRes.status === 200) {
          this.settings = settingsRes.data;
          if (!this.settings.customEffect) {
            this.settings.config = JSON.parse(JSON.stringify(this.settings.extendConfig));
          }
          this.$nextTick(() => {
            this.loading = false;
            this.unsave = false;
          });
        } else {
          this.loading = false;
          this.$errorTip(settingsRes.message);
        }
      });
    },
    saveSettings() {
      let vList = [];
      Object.values(this.$refs).forEach(list => {
        if(Array.isArray(list)){
          list.forEach(form => {
            if (form && form.validate) {
              vList.push(form.validate())
            }
          });
        }else{
          if (list && list.validate) {
            vList.push(list.validate())
          }
        }
      });
      Promise.all(vList).then(() => {
        for (const category of this.categoryList) {
          let totalWeight = 0;
          let itemCount = 0;
          if(category.value==='normal'){
            continue;
          }
          for (const item of this.settings.config[category.value]) {
            if(item.forced || !item.selected){
              continue;
            }
            itemCount++;
            totalWeight+=item.weight;
          }
          if(itemCount>0 && totalWeight !== 100) {
            this.$errorTip(category.label + " 的各小项的权重之和不等于100");
            return;
          }
        }
        const paramsSettings = JSON.parse(JSON.stringify(this.settings));
        if (!this.settings.customEffect) {
          paramsSettings.config = null;
        }
        resourceHealthSettingService.saveSettings(this.currentTypeName, paramsSettings).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '保存成功',
              type: 'success'
            });
            this.$nextTick(() => {
              this.unsave = false
            })
          } else {
            this.$errorTip(res.message)
          }
        });

      }).catch(() => {
        this.$errorTip("请将参数填写完整")
      });
    },
    comparisonOptions(row) {
      // if( (row.type==="ENUM" || (row.options && row.options.length))  && row.columnDesc!=='协议状态' && row.columnDesc!=='离线状态'){
      //   return [{label:"包含",value:"EQ"},{label:"不包含",value:"NE"}];
      // }else{
      return this.$store.getters.dictionaryInfo['system_comparison'].options.filter(op => row.comparisons.includes(op.value));
      // }
    },
    customEffectChange() {
      if (!this.settings.customEffect) {
        this.settings.config = JSON.parse(JSON.stringify(this.settings.extendConfig));
      }
    }
  }
};
