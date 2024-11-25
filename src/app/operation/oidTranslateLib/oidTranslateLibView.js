import mibOidService from '@/api/monitor/mibOidService.js';
import enumSelect from '@/app/components/enum/select';
import { debounce } from "lodash";

export default {
  name: 'oidTranslateLibView',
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
          } else if (valueItem.label == null || valueItem.label === '') {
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
    return {
      form: {
        id: '',
        mibNodeName: '',
        mibNodeLabel: '',
        oid: '',
        enumType: null,
        sysEnum: '',
        enumList: []
      },
      rules: {
      },
      tableConfig: {
        selectMode: false,
        columns: [
          {name: "value", label: "值", width: 100, sortable: false},
          {name: "label", label: "翻译", width: 100, sortable: false},
        ],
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
  watch: {
    "form.mibNodeLabel": {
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
    this.form.id = this.$route.params.id
    this.getById()
  },
  methods: {
    getById() {
      return new Promise((resolve, reject) => {
        mibOidService.getOidTransferById(this.form.id).then(res => {
          if(res.status == 200) {
            this.form = res.data
            this.enumChange(this.form.sysEnum)
            if(this.form.enumList != null && this.form.enumList !== '') {
              const mapList = JSON.parse(this.form.enumList)
              this.form.enumList = mapList.map(item => {
                const entry = Object.entries(item)[0]
                return  {
                  value: entry[0],
                  label: entry[1]
                }
              })
            }
            resolve()
          } else {
            reject()
            this.$errorTip(res.message)
          }
        })
      })
    },
    goback() {
      this.$backPage({
        to: {
          name: "oidTranslateLib",
        },
        close: true,
      });
    },
    addOidTranslateLib() {
      this.$toPage({
        name: 'oidTranslateLibAdd'
      });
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
