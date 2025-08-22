import mibOidService from '@/api/monitor/mibOidService.js';
import enumSelect from '@/app/components/enum/select';

export default {
  name: 'oidTranslateLibAdd',
  components: {
    enumSelect
  },
  data() {
    const checkEnumList = (rule, value, callback) => {
      if(this.form.enumType !== 2) {
        callback();
        return
      }
      if (value == null || value.length == 0) {
        callback(new Error('请添加翻译'));
      } else {
        let existValue = [];
        for (let i = 0; i < value.length; i++) {
          const valueItem = value[i]
          if (valueItem.value == null || valueItem.value === '') {
            callback(new Error('有值未填写！'));
            break;
          } else if (valueItem.name == null || valueItem.name === '') {
            callback(new Error('有翻译未填写！'));
            break;
          }
          if(existValue.findIndex(v => v === valueItem.value) >= 0){
            callback(new Error('存在重复的值！'));
            break;
          }else{
            existValue.push(valueItem.value);
          }
        }
        callback();
      }
    }
    const checkSysEnum = (rule, value, callback) => {
      if(this.form.enumType !== 1) {
        callback();
        return
      }
      if (value == null || value === '') {
        callback(new Error('请添加字典'));
        return
      }
      callback();
    }

    const checkEnumType = (rule, value, callback) => {
      if (this.form.enumType === null) {
        callback(new Error("请选择值类型"));
        return;
      }
      callback();
    }
    return {
      form: {
        mibNodeName: '',
        mibNodeLabel: '',
        oid: '',
        enumType: null,
        sysEnum: '',
        enumList: []
      },
      rules: {
        mibNodeName: [
          {required: true, message: '名称不能为空', trigger: 'blur'}
        ],
        // mibNodeLabel: [
        //   {required: true, message: '别名不能为空', trigger: 'blur'}
        // ],
        oid: [
          {required: true, message: 'OID不能为空', trigger: 'blur'}
        ],
        enumType: [
          {required: true, validator: checkEnumType, trigger: 'change'}
        ],
        sysEnum: [
          {required: true, validator: checkSysEnum, trigger: 'change'}
        ],
        enumList: [
          {required: true, validator: checkEnumList, trigger: 'change'}
        ]
      },
      tableConfig: {
        selectMode: false,
        columns: [
          {name: "value", label: "值", width: 100, type: 'input', isRequired: true, sortable: false},
          {name: "name", label: "翻译", width: 100, type: 'input', isRequired: true, sortable: false},
        ],
        operation: {
          actions: [{name: "delete", label: "删除", icon: "delete", act: this.delOption}]
        },
        sort: {},
      },
      dialogProgramVisible: false,
      initialData: null,
      valueTypeOptions: [{
        value: 1,
        label: "系统字典"
      }, {
        value: 2,
        label: "自定义字典"
      }, {
        value: 3,
        label: "字符串"
      }, {
        value: 4,
        label: "OID"
      }, {
        value: 5,
        label: "端口"
      }],
      previewTableConfig: {
        selectMode: false,
        columns: [
          {name: "value", label: "值", width: 100, sortable: false},
          {name: "label", label: "翻译", width: 100, sortable: false},
        ],
        sort: {},
      },
      preiviewDictOptions: []
    }
  },
  created() {
  },
  mounted() {
    this.initialData = JSON.stringify(this.form)
  },

  methods: {
    goback() {
      if (JSON.stringify(this.form) !== this.initialData) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({
            to: {
              name: "oidTranslateLib",
            },
            close: true,
          });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({
          to: {
            name: "oidTranslateLib",
          },
          close: true,
        });
      }
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          // if (this.form.mibNodeLabel == '') {
          //   this.form.mibNodeLabel = this.form.mibNodeName
          // }
          const params = JSON.parse(JSON.stringify(this.form))
          if(this.form.enumList) {
            // const mapList = this.form.enumList.map(item => ({
            //   [item.value]: item.label
            // }))
            // this.form.enumList = JSON.stringify(mapList)
            params.enumList = JSON.stringify(this.form.enumList)
          }
          mibOidService.saveOidTransfer(params).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });

              this.$toPage({
                name: 'oidTranslateLibEdit',
                params: {
                  id: res.data.id
                }
              }, true)
            } else {
              this.$errorTip(res.message)
            }
          })
        } else {
          return false;
        }
      });
    },
    createItems() {
      this.form.enumList.push({
        value: '',
        name: ''
      })
    },
    delOption(row, index) {
      this.form.enumList.splice(index, 1)
    },
    enumChange(v) {
      this.preiviewDictOptions = []
      if(v != null && v !== '') {
        const dict = this.__getEnum(v)
        this.preiviewDictOptions = dict.options
      }
    }
  },
};
