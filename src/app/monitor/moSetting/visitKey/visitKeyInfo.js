import { debounce } from "lodash";
import ToolsDialog from "@/app/components/protocols/toolsDialog/index.vue";
import { getDefaultConfig } from "@/app/components/protocols/utils/config";
import {
  getProtocolsComponents,
  handleProtocolChange,
} from "@/app/components/credential/utils/index";
import { protocol2Root } from "@/app/components/credential/utils/config";
import AdaptList from "./adaptList.vue";
import { getData, save } from "./utils/request";
import { handleGoback, getTestConfig } from "./utils/index";
import {
  isShowTestBtn,
  getDefaultForm,
  ADD,
  EDIT,
  DETAIL,
} from "./utils/config";
const protocolsComponents = getProtocolsComponents();

import Placeholder from "@/app/components/credential/placeholder/index.vue";

export default {
  name: "VisitKeyInfo",
  components: { Placeholder, ToolsDialog, AdaptList, ...protocolsComponents },
  data() {
    const form = getDefaultForm();

    return {
      form,
      act: getDefaultConfig(),
      name: "",
      properties: [],
      // 创建访问凭据时账户的角色
      credRoles: this.$store.getters.roles, // 用户角色 type: Array<string>
    };
  },
  computed: {
    ifShowTestBtn() {
      return isShowTestBtn(this.protocol);
    },
    protocol() {
      return this.form.protocol;
    },
    ifAddMode() {
      // 是否是新增模式
      return this.mode === ADD;
    },
    ifEditMode() {
      // 是否是编辑模式
      return this.mode === EDIT;
    },
    ifDetailMode() {
      // 是否是详情只读模式
      return this.mode === DETAIL;
    },
    mode() {
      let mode = "";

      if (this.$route.name?.includes("Add")) {
        mode = ADD;
      } else if (this.$route.name?.includes("Edit")) {
        mode = EDIT;
      } else if (this.$route.name?.includes("Detail")) {
        mode = DETAIL;
      }

      return mode;
    },
    resourceMetaRoot() {
      const root = protocol2Root[this.form.protocol];
      return root ? root : "Resource";
    },
  },
  watch: {
    "form.name": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    if (this.ifEditMode || this.ifDetailMode) {
      this.name = this.$route.params.name;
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
      const { form, properties, credRoles } = await getData({ name: this.name, vm: this });
      this.$set(this, "form", form);

      this.properties = properties;

      if (credRoles.length > 0) {
        this.credRoles = credRoles;
      }
    },
    handleProtocolChange(protocol) {
      handleProtocolChange({ form: this.form, protocol });
    },
    goAdd() {
      this.$toPage({
        name: "visitKeyAdd",
      });
    },
    goEdit() {
      this.$toPage(
        {
          name: "visitKeyEdit",
          params: {
            name: this.name,
          },
        },
        true
      );
    },
    showAdaptList() {
      this.$refs.adaptListRef.toggleVisible();
    },
    goback() {
      handleGoback({ vm: this }).then(() => {
        this.$backPage({
          to: {
            name: "visitKey",
          },
          close: true,
        });
      });
    },
    validate() {
      const validatePromise = new Promise((resolve) => {
        const returnData = { result: false, message: "" };

        try {
          this.$refs.protocol.validate((valid) => {
            returnData.result = valid;
          });
        } catch (err) {
          returnData.result = false;
          returnData.message = err;
        }

        return resolve(returnData);
      });

      return validatePromise;
    },
    async save() {
      const { result: valiResult } = await this.validate();
      if (!valiResult) return;

      const data = this.form;

      if (!data.resourceClass) {
        data.resourceClass = "Resource";
      }

      const { result, res, message } = await save({ data, name: this.name });

      if (result) {
        this.$message({
          message: "保存成功",
          type: "success",
        });

        if (this.ifAddMode) {
          this.$toPage(
            {
              name: "visitKeyEdit",
              params: {
                name: res.data.name,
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
    openTest() {
      const { protocol, form } = this;
      const act = getTestConfig({ protocol, form });

      this.act = act;
    },
  },
};
