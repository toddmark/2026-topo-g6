import healthDevSettingService from "@/api/operation/healthDevSettingService";

export default {
  name: 'healthDevSettings',
  components: {},
  data() {
    return {
      settings: [],
      rules: {
        label: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ]
      }
    }
  },
  mounted() {
    this.getData()
  },
  computed: {},
  methods: {
    getData() {
      healthDevSettingService.getSettings().then(res => {
        if (res.status === 200) {
          this.settings = res.data.settings;
          this.settings.forEach((category) => {
            let categoryOption = this.$store.getters.dictionaryInfo['health_category'].options.find(option => option.value === category.name);
            if (categoryOption) {
              category.label = categoryOption.label;
            }
            if(category.itemList && category.itemList.length){
              category.itemList.forEach(item=>{
                let itemOption = this.$store.getters.dictionaryInfo['health_category_item'].options.find(option => option.value === item.name);
                if (itemOption) {
                  item.label = itemOption.label;
                  item.description = itemOption.description;
                }
              });
            }
          });
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    saveSettings() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          healthDevSettingService.saveSettings({settings:this.settings}).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              this.getData();
            } else {
              this.$errorTip(res.message)
            }
          })
        } else {
          return false;
        }
      });
    }
  }
};
