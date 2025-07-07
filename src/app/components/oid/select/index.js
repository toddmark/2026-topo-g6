import MibDialog from "@/app/components/oid/dialog/index.vue";
import { replacePrefix } from "@/utils/index";
import { filterOptions, initOidOptions } from "./utils/index";
import { getOidTransferByOid } from "./utils/request";
import { getMibDialogConfig } from "./utils/config";

export default {
  name: "OidSelect",
  components: {
    MibDialog,
  },
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  inject: {
    elForm: {
      default: "",
    },
    elFormItem: {
      default: "",
    },
  },
  data() {
    return {
      isShowOidLabel: false,
      oidLabel: "",
      oidOptions: initOidOptions({ vm: this }),
      ableToShowOidLabel: false,
      mibDialogConfig: getMibDialogConfig(),
    };
  },
  computed: {
    btnTip() {
      return this.isShowOidLabel ? "显示oid" : "显示名称";
    },
    btnIcon() {
      return this.isShowOidLabel ? "&#xe6dc;" : "&#xe6db;";
    },
    btnDisabled() {
      const { innerValue, ableToShowOidLabel } = this;
      return this.__isEmptyStrOrNull(innerValue) && ableToShowOidLabel;
    },
    innerValue: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit("change", val);
      },
    },
    inputDisabled() {
      return this.disabled || (this.elForm || {}).disabled;
    },
  },
  created() {},
  methods: {
    querySearch(queryString, cb) {
      const results = filterOptions({ options: this.oidOptions, queryString });
      // 调用 callback 返回建议列表的数据
      cb(results);
    },
    handleSelect(item) {
      this.innerValue = item.oid;
    },
    async toggleShowOidLabel() {
      if (this.__isEmptyStrOrNull(this.innerValue)) {
        return this.$warn("请先输入oid");
      }

      const oldIsShowOidLabel = this.isShowOidLabel;
      const newIsShowOidLabel = !this.isShowOidLabel;

      this.isShowOidLabel = newIsShowOidLabel;

      if (this.isShowOidLabel) {
        this.ableToShowOidLabel = true;
        const { success, data, message } = await getOidTransferByOid({
          oid: this.innerValue,
        });
        this.ableToShowOidLabel = false;

        if (success) {
          if (data) {
            const label = this.__isNotEmpty(data.mibNodeLabel)
              ? data.mibNodeLabel
              : data.mibNodeName;

            this.oidLabel = replacePrefix({
              original: this.innerValue,
              search: data.oid,
              replacement: label,
            });
          } else {
            // 恢复到原来的值
            this.isShowOidLabel = oldIsShowOidLabel;
            this.$warn("没有查询到此OID的信息！");
          }
        } else {
          this.$errorTip(message);
        }
      } else {
        this.oidLabel = "";
      }
    },
    openMibDialog() {
      this.mibDialogConfig.visible = true;
    },
    closeMibDialog() {
      this.mibDialogConfig = getMibDialogConfig();
    },
    selectMib(args = {}) {
      const { data } = args;
      this.innerValue = data.oid;

      this.closeMibDialog();
    },
  },
};
