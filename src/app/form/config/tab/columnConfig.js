import draggable from "vuedraggable";

export default {
  components: {
    draggable,
  },
  model: {
    prop: "columns",
    event: ["change"],
  },
  props: {
    columns: {
      required: false,
    },
  },
  data() {
    return {
      activeNames: ["overview", "setting"],
      allTypes: [
        { value: 'text', label: 'text' },
        { value: 'input', label: 'input' },
        { value: 'enum', label: 'enum' },
        { value: 'template', label: 'template' },
        { value: 'router', label: 'router' },
        { value: 'Date', label: 'Date' },
        { value: 'resourceClass', label: 'resourceClass' },
        { value: 'person', label: 'person' },
        { value: 'eval', label: 'eval' },
        { value: 'html', label: 'html' },
        { value: 'vue', label: 'vue' },
        { value: 'expand', label: 'expand' },
        { value: 'ip', label: 'ip' },
      ],
      rules: {},
      form: {
        columns: JSON.parse(JSON.stringify(this.columns))
      },
      tableConfig: {
        selectMode: "multi",
        columns: [],
        stripe: false
      },
      page: []
    };
  },
  created() {
    this.tableConfig.columns = this.form.columns
  },
  methods: {
    addColumn() {
      this.form.columns.push({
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
    loadPage() {
      
    }
  },
  watch: {
    columns: {
      handler(val) {
        val && val.length > 0 && val.forEach((item, index) => {
          this.rules['columns.'+index+'.name'] = [
            { required: true, message: '请输入标识', trigger: 'blur' }
          ]
          this.rules['columns.'+index+'.label'] = [
            { required: true, message: '请输入名称', trigger: 'blur' }
          ]
        })
        this.rules = {}

      }
    }
  },
  computed: {
  }
};
