import dictionaryService from "@/api/systemSetting/dictionary/dictionaryService.js";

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
      activeNames: ['1', '2'],
      // dictionaryTableData: [],
      dictionaryTotalCount: 0,
      // 默认显示第几页
      dictionaryCurrentPage: 1,
      // 个数选择器（可修改）
      dictionaryPageSizes: [10, 20, 30, 40],
      // 默认每页显示的条数（可修改）
      dictionaryPageSize: 10,
      dictionaryNO: null,
      dataType_options: [{value:"boolean", label:"布尔"}, {value:"string", label:"字符串"} , {value:"number", label:"数字"}],
      boolean_options: ["true", "false"],


      tableConfig: {
        selectMode: false,
        columns: [{ name: "label", label: "选项名称", width: 100, type: 'input', sortable: false },
        { name: "value", label: "选项值", width: 100, type: 'template', sortable: false },
        { name: "description", label: "描述", width: 100, type: 'input', sortable: false }],
        sort: {},
        stripe: false
      },
    }
  },
  created() {
    this.name = this.$route.params.name
    this.getData()
  },


  methods: {
    getData() {
      dictionaryService.getDictionaryInfo(this.name).then(res => {
        if (res.status === 200) {
          // this.$message({
          //   message: "获取此常数字典详细信息成功",
          //   type: 'success',
          // });
          this.form = res.data ? res.data : {}
          // if (this.form.flag == "0")
          //   this.form.flag = "系统"
          // if (this.form.flag == "1")
          //   this.form.flag = "自定义"
          // if (this.form.dataType == "string")
          //   this.form.dataType = "字符串"
          // if (this.form.dataType == "number")
          //   this.form.dataType = "数字"
          // if (this.form.dataType == "boolean")
          //   this.form.dataType = "布尔类型"
          if (!this.form.options)
            this.form.options = []
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$router.go(-1)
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
      })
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