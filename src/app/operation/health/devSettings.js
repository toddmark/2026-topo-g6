import healthDevSettingService from "@/api/operation/healthDevSettingService";
import healthRuleService from "@/api/operation/healthRuleService";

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
    this.getData();
  },
  computed: {},
  methods: {
    handleRowClass({row}) {
      return row.enable ? ["enabled-item","rowClassName"] : ["not-enabled-item","rowClassName"]
    },
    handleEnable(category, selection) {
      category.itemList.forEach(item => {
        item.enable = selection.includes(item)
      });
    },
    getData() {
      healthDevSettingService.getSettings().then(res => {
        if (res.status === 200) {
          this.settings = res.data;
          this.settings.forEach((category) => {
            if (category.itemList && category.itemList.length) {
              category.itemList.forEach(item => {
                let itemOption = this.$store.getters.dictionaryInfo['health_category_item'].options.find(option => option.value === item.name);
                if (itemOption) {
                  item.description = itemOption.description;
                }
              });
            }
            setTimeout(() => {
              category.itemList.filter(item => item.enable).forEach(row => {
                this.$refs[category.name][0].toggleRowSelection(row, true);
              });
            })
          });
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    saveSettings() {
      let vList = [];
      Object.values(this.$refs).forEach(list => {
        list.forEach(form => {
          if (form && form.validate) {
            vList.push(form.validate())
          }
        });
      });
      Promise.all(vList).then(() => {
        let totalWeight = this.settings.reduce((accumulator, category) => {
          accumulator+=category.weight
          return accumulator;
        },0);
        if(totalWeight!==100){
          this.$errorTip("各大项的权重之和不等于100");
          return;
        }
        for(const category of this.settings){
          if(category.itemList.some(item=>item.enable)) {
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

        healthDevSettingService.saveSettings(this.settings).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '保存成功',
              type: 'success'
            });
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
