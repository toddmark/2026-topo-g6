import healthDevSettingService from "@/api/operation/healthDevSettingService";
import './mock.js';

export default {
  name: 'healthSettings',
  components: {},
  data() {
    return {
      settings: []
    }
  },
  mounted() {
    this.getData();
  },
  computed: {},
  methods: {
    handleRowClass({row}) {
      return row.enable ? "enabled-item" : "not-enabled-item"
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
            let categoryOption = this.$store.getters.dictionaryInfo['health_category'].options.find(option => option.value === category.name);
            if (categoryOption) {
              category.label = categoryOption.label;
            }
            if (category.itemList && category.itemList.length) {
              category.itemList.forEach(item => {
                let itemOption = this.$store.getters.dictionaryInfo['health_category_item'].options.find(option => option.value === item.name);
                if (itemOption) {
                  item.label = itemOption.label;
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
      // this.$refs.form.validate((valid) => {
      //   if (valid) {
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
      // } else {
      //   return false;
      //   }
      // }
      // );
    }
  }
};
