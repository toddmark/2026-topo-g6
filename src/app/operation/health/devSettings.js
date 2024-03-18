import healthDevSettingService from "@/api/operation/healthDevSettingService";

export default {
  name: 'healthSettings',
  components: {},
  data() {
    return {
      settings: [],
      forms: {}
    }
  },
  mounted() {
    this.getData().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['settings'] )
      })
    });
  },
  computed: {},
  methods: {
    thresholdRequired(category){
      return category.enable && category.itemList.some(item => item.editable && item.enable);
    },
    handleRowClass({row}) {
      return row.enable ? ["enabled-item", "rowClassName"] : ["not-enabled-item", "rowClassName"]
    },
    handleEnable(category, selection) {
      category.itemList.forEach(item => {
        item.enable = selection.includes(item)
      });
      category.enable = category.itemList.some(item => item.enable);
      if (!category.enable) {
        category.weight = 0;
      }
    },
    getData() {
      return new Promise((resolve, reject) => {
        healthDevSettingService.getSettings().then(res => {
          if (res.status === 200) {
            this.settings = res.data;
            this.settings.forEach((category) => {
              this.$set(category, 'enable', category.itemList.some(item => item.enable))
              if (!category.enable) {
                category.weight = 0;
              }
              this.$nextTick(() => {
                category.itemList.filter(item => item.enable).forEach(row => {
                  this.$refs[category.name][0].toggleRowSelection(row, true);
                });
                resolve()
              })
            });
          } else {
            reject()
            this.$errorTip(res.message)
          }
        })
      })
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
        let totalWeight = this.settings.reduce((accumulator, category) => {
          accumulator += category.weight
          return accumulator;
        }, 0);
        if (totalWeight !== 100) {
          this.$errorTip("各大项的权重之和不等于100");
          return;
        }
        let noItem = true;
        for (const category of this.settings) {
          if (category.itemList.some(item => item.enable)) {
            noItem = false;
            totalWeight = category.itemList.reduce((accumulator, item) => {
              if (item.enable) {
                accumulator += item.weight
              }
              return accumulator;
            }, 0);
            if (totalWeight !== 100) {
              this.$errorTip(category.label + " 各小项的权重之和不等于100");
              return;
            }
          }
        }
        if (noItem) {
          this.$errorTip("请至少勾选一个检测项");
          return;
        }

        healthDevSettingService.saveSettings(this.settings).then(res => {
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
        return false;
      });
    }
  }
};
