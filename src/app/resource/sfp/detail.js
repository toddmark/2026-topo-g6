import metaResource from "@/app/components/meta/resource/index.vue";

import {
  getDefaultForm,
  getRules,
  getRxPowerList,
  getTempList,
  getRxPowerTableConfig,
  getTempTableConfig,
  getRxPowerNumColNames,
  getTempNumColNames,
} from "./utils/config";
import { getData, save } from "./utils/request";
import { validateTx, validateRx, validateTemp } from "./utils/index";

export default {
  name: "SfpDetail",
  components: {
    metaResource,
  },
  data() {
    return {
      form: getDefaultForm(),
      rxPowerNumColNames: getRxPowerNumColNames(),
      tempNumColNames: getTempNumColNames(),
      rules: getRules(),
      rxPowerTableConfig: getRxPowerTableConfig(),
      tempTableConfig: getTempTableConfig(),
      rxPowerList: getRxPowerList(),
      tempList: getTempList(),
    };
  },
  computed: {
    routeName() {
      return this.$route.name || "";
    },
    ifAddMode() {
      // 是否是新增模式
      return this.routeName.includes("Add");
    },
    ifEditMode() {
      // 是否是编辑模式
      return this.routeName.includes("Edit");
    },
    ifDetailMode() {
      // 是否是详情只读模式
      return this.routeName.includes("Detail");
    },
  },
  created() {
    if (this.ifEditMode || this.ifDetailMode) {
      this.form.id = this.$route.params.id;

      this.getData().then(() => {
        if (this.ifEditMode) {
          this.$nextTick(() => {
            this.$watchPropsChange(["form"]);
          });
        }
      });
    }
  },
  methods: {
    async getData() {
      const { id } = this.form;
      const { success, form } = await getData({ id });

      if (success) {
        if (form) {
          this.form = form;
        }
      } else {
        this.$errorTip("数据获取失败");
      }
    },
    async goback() {
      if (this.unsave) {
        const { action } = await this.$commonHiteConfirm({
          text: "有数据未保存，要返回吗?",
        });

        if (action !== "confirm") return;
      }

      this.$backPage({
        to: {
          name: "sfp",
        },
        close: true,
      });
    },
    // 跳转到编辑页
    goEdit() {
      this.$toPage(
        {
          name: "sfpEdit",
          params: {
            id: this.form.id,
          },
        },
        true
      );
    },
    // 跳转到添加页
    goAdd() {
      this.$toPage({
        name: "sfpAdd",
      });
    },
    isRxPowerNumberCol({ name }) {
      return this.rxPowerNumColNames.includes(name);
    },
    isTempNumberCol({ name }) {
      return this.tempNumColNames.includes(name);
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => resolve(valid))
      );
    },
    validateThreshold() {
      const { form } = this;
      return new Promise((resolve) => {
        let valid = true;
        const txValid = validateTx({ form });
        const rxValid = validateRx({ form });
        const tempValid = validateTemp({ form });

        if (txValid.empty || rxValid.empty || tempValid.empty) {
          valid = false;
          this.$warn("发送功率、接收功率、温度中每种类型的阈值至少填写一个且不能为0");
        } else if (
          txValid.someOneZero ||
          rxValid.someOneZero ||
          tempValid.someOneZero
        ) {
          valid = false;

          this.$warn("阈值不能为0");
        }

        resolve(valid);
      });
    },
    // 保存
    async save() {
      const valid = await this.validate();
      const validThreshold = await this.validateThreshold();
      if (!valid || !validThreshold) return;

      const { success, res, message } = await save({ data: this.form });

      if (success) {
        this.$message({
          message: "保存成功",
          type: "success",
        });

        if (this.ifAddMode) {
          this.$toPage(
            {
              name: "sfpEdit",
              params: {
                id: res.data.id,
              },
            },
            true
          );
        } else if (this.ifEditMode) {
          this.getData().then(() => {
            this.$nextTick(() => {
              this.unsave = false;
            });
          });
        }
      } else {
        this.$errorTip(message);
      }
    },
  },
};
