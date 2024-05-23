import dictionaryService from "@/api/systemSetting/dictionary/dictionaryService.js";
import { debounce } from "lodash";

export default {
  name: 'dictionaryDetail',
  data() {
    return {
      name: null,
      form: {
        name: '',
        label: '',
        dataType: '',
        flag: '',
        description: '',
        options: [],
      },
      dictionaryTotalCount: 0,
      dictionaryCurrentPage: 1,
      dictionaryPageSizes: [10, 20, 30, 40],
      dictionaryPageSize: 10,
      dictionaryNO: null,
      dataType_options: [{ value: "boolean", label: "布尔" }, { value: "string", label: "字符串" }, { value: "number", label: "数字" }],
      boolean_options: ["true", "false"],

      tableConfig: {
        selectMode: false,
        columns: [{ name: "label", label: "选项名称", width: 100, sortable: false },
        { name: "value", label: "选项值", width: 100, sortable: false },
        { name: "description", label: "描述", width: 100, sortable: false },
        { name: "flag", type: "enum", label: "标记", width: 100, sortable: false, enum: "system_flag" }],
        sort: {},
      },
    }
  },
  watch: {
    "form.label": {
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
    this.name = this.$route.params.name
    this.getData()
  },
  methods: {
    getData() {
      dictionaryService.getDictionaryInfo(this.name).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          if (!this.form.options) {
            this.form.options = []
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      this.$backPage({
        to: {
          name: "dictionary",
        },
        close: true,
      });
    },
    dictionaryAdd() {
      this.$toPage({
        name: 'dictionaryAdd'
      });
    },
    goEdit() {
      this.$toPage({
        name: 'dictionaryEdit',
        params: {
          name: this.name
        }
      }, true)
    },
    getRowKeys(row) {
      return row["name"]
    },
    headerrowClass({ rowIndex }) {
      if (rowIndex === 0)
        return { background: "#414654", height: "48px", borderColor: 'black' };
    },
  },
};
