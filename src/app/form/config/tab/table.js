import draggable from "vuedraggable";
import editor from "vue2-ace-editor";
import enumSelect from '@/app/components/enum/select';

export default {
  components: {
    draggable,
    editor,
    enumSelect
  },
  model: {
    prop: "config",
    event: ["change"],
  },
  props: {
    config: {
      required: false,
    },
  },
  data() {
    return {
      allTypes: [
        { value: 'text', label: '显示' },
        { value: 'enum', label: '字典' },
        { value: 'router', label: '跳转' },
        { value: 'Date', label: '日期' },
        { value: 'meta', label: '元类型' },
        { value: 'eval', label: 'eval' },
        { value: 'html', label: 'html' },
        { value: 'vue', label: 'vue' },
        { value: 'ip', label: 'ip' },
      ],
      rules: {},
      form: {
        tableConfig: JSON.parse(JSON.stringify(this.config))
      },
      tableConfig: {
        selectMode: "multi",
        columns: [],
        stripe: false
      },
      page: [],
      showTable: true,
      dialogTextVisible: false,
      currText: null,
      currColumn: {},
      clickIndex: null
    };
  },
  created() {
    if(this.form.tableConfig.columns && this.form.tableConfig.columns.length > 0) {
      this.form.tableConfig.columns.forEach((item, index) => {
        this.rules['tableConfig.columns.'+index+'.name'] = [
          { required: true, message: '请输入标识', trigger: 'blur' }
        ]
        this.rules['tableConfig.columns.'+index+'.label'] = [
          { required: true, message: '请输入名称', trigger: 'blur' }
        ]
      })
    }
    this.config.columns = this.form.tableConfig.columns
  },
  methods: {
    editorInit: function () {
      require("brace/ext/language_tools");
      require("brace/theme/chrome");
      require("brace/mode/javascript");
      require("brace/snippets/javascript");
      require('brace/mode/html');
      require('brace/snippets/html');
    },
    addColumn() {
      this.form.tableConfig.columns.push({
        name: "",
        label: "",
        width: 100,
        widthFixed: false,
        sortable: false,
        search: true,
        type: "text",
        parameters: {},
        description: ""
      })
    },
    typeChange(v, column) {
      if(v === 'enum') {
        if(column.parameters.options && column.parameters.options.length > 0 && !Reflect.has(column.parameters, 'enumType')) {
          this.$set(column.parameters, 'enumType', 'options')
        } else {
          this.$set(column.parameters, 'enumType', 'enum')
        }
      } else if(v === 'router' && !Reflect.has(column.parameters, 'router')) {
        this.$set(column.parameters, 'router', {
          name: '',
          params: ''
        })
      } else if(v === 'eval' && !Reflect.has(column.parameters, 'eval')) {
        this.$set(column.parameters, 'eval', '')
      } else if(v === 'html' && !Reflect.has(column.parameters, 'html')) {
        this.$set(column.parameters, 'html', '')
      } else if(v === 'vue' && !Reflect.has(column.parameters, 'vue')) {
        this.$set(column.parameters, 'vue', '')
      }
    },
    createItems(column) {
      if(!column.parameters.options) {
        this.$set(column.parameters, 'options', [])
      }
      column.parameters.options.push({
        value: '',
        label: ''
      })
    },
    delColumn(index) {
      this.form.tableConfig.columns.splice(index, 1)
    },
    loadPage() {
      
    },
    openTypeDialog(column, parameters) {
      this.currColumn = column
      const type = this.currColumn.type
      if(type === 'eval') {
        this.openEvalDialog(parameters.eval)
      } else if(type === 'html') {
        this.openHtmlDialog(parameters.html)
      } else if(type === 'vue') {
        this.openVueDialog(parameters.vue)
      }
    },
    openEvalDialog(param) {
      this.currText = param
      this.dialogTextVisible = true
    },
    openHtmlDialog(param) {
      this.currText = param
      this.dialogTextVisible = true
    },
    openVueDialog(param) {
      this.currText = param
      this.dialogTextVisible = true
    },
    confirmText() {
      const type = this.currColumn.type
      if(type === 'eval') {
        this.currColumn.parameters.eval = this.currText
      } else if(type === 'html') {
        this.currColumn.parameters.html = this.currText
      } else if(type === 'vue') {
        this.currColumn.parameters.vue = this.currText
      }
      this.currText = null
      this.dialogTextVisible = false
    },
    closeText() {
      this.dialogTextVisible = false
      this.currText = null
    }
  },
  watch: {
    'form.tableConfig.columns': {
      handler(val) {
        // val && val.length > 0 && val.forEach((item, index) => {
        //   this.rules['tableConfig.columns.'+index+'.name'] = [
        //     { required: true, message: '请输入标识', trigger: 'blur' }
        //   ]
        //   this.rules['tableConfig.columns.'+index+'.label'] = [
        //     { required: true, message: '请输入名称', trigger: 'blur' }
        //   ]
        // })
        
        this.tableConfig = this.__parseTableConfig(res.data.tableConfig, operation);
        this.config.columns = val
        this.showTable = false
        this.$nextTick(() => {
          this.showTable = true
        })
      },
      deep: true
    }
  },
  computed: {
  }
};
