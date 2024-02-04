import widgetService from '@/api/home/widget/widgetService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";
import resourceService from "@/api/cmdb/resourceService.js";
import enumSelect from '@/app/components/enum/select';
import indicatorItemCascader from '@/app/components/indicator/cascader/index.vue'
import { min } from 'lodash';

export default {
  name: 'widgetSetting',
  components: {
    resourceMeta,
    resourcePicker,
    enumSelect,
    indicatorItemCascader
  },
  props: {
    data: {
      type: Object
    },
    dashboardType: {
      type: String
    }
  },
  data() {
    const checkTimeRange = (rule, value, callback) => {
      if (value === null || value === '') {
        callback(new Error('请选择时间范围'));
      } else if (value === 'few') {
        if (this.form.fewHours == null || this.form.fewHours == '' || this.form.fewHours <= 0) {
          callback(new Error('请选择时间范围'));
        } else {
          callback();
        }
      } else if (value === 'custom') {
        if (this.form.dateTimeRange == null || this.form.dateTimeRange == '') {
          callback(new Error('请选择时间范围'));
        } else {
          callback();
        }
      } else {
        callback();
      }
    }
    const checkIndicatorPageSelected = (rule, value, callback) => {
      if (value === null || value.length == 0) {
        callback(new Error('请添加性能指标'));
      } else {
        let existItems = [];
        for (let i = 0; i < value.length; i++) {
          const valueItem = value[i]
          if (valueItem.resourceClass == null || valueItem.resourceClass == '') {
            callback(new Error('有资源类型漏选！'));
            break;
          } else if (valueItem.resourceId == null && this.dashboardType == 'dashboard') {
            callback(new Error('有资源漏选！'));
            break;
          } else if (valueItem.indicatorName == null) {
            callback(new Error('有指标漏选！'));
            break;
          } else if (valueItem.itemName == null || valueItem.itemName == '') {
            callback(new Error('有指标项漏选！'));
            break;
          } else if (valueItem.config.indicatorType == 'collection' && (valueItem.key == null || valueItem.key == '')) {
            callback(new Error('有键值未填写！'));
            break;
          }
          let itemSignature = valueItem.resourceClass+"/"+valueItem.resourceId+"/"+valueItem.indicatorName+"/"+valueItem.key;
          if(existItems.some(item=>item===itemSignature)){
            callback(new Error('存在重复的项！'));
            break;
          }else{
            existItems.push(itemSignature);
          }
        }
        callback();
      }
    }

    return {
      id: null,
      localData: JSON.parse(JSON.stringify(this.data)),
      root: "",
      form: {
        id: 0,
        name: 'performance',
        label: "",
        showLabel: '1',
        frequency: -1,
        timeRange: '1',
        fewHours: 1,
        dateTimeRange: [],
        pk: null,
        indicatorPageSelected: []
      },
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        indicatorPageSelected: [
          { required: true, validator: checkIndicatorPageSelected, trigger: 'change' }
        ],
        timeRange: [
          { required: true, validator: checkTimeRange, trigger: 'change' }
        ]
      },
      timeRangeOptions: [
        { value: '1', label: '近24小时' },
        { value: '3', label: '近3天' },
        { value: '7', label: '近7天' },
        { value: '30', label: '近30天' },
        { value: 'custom', label: '自定义' },
        { value: 'few', label: '最近' },
      ],
      indicatorSelectedConfig: {
        selectMode: false,
        columns: [
          { name: "resourceId", label: "资源名称", type: "template", width: 180, sortable: false },
          { name: "resourceClass", label: "资源类型", type: "template", width: 100, sortable: false },
          { name: "itemName", label: "指标", type: "template", width: 180, sortable: false },
          { name: "key", label: "索引", width: 120, type: "template", sortable: false },
          { name: "alias", label: "别名", width: 150, type: "input", sortable: false },
        ],
        operation: {
          width: 60,
          actions: [{ name: "delete", label: "删除", icon: "delete", act: this.delRow }]
        },
      },
      resourceForm: {
        resourceClass: '',
        resourceId: null
      },
      pickerOptions: {
        onPick: ({ maxDate, minDate }) => {
          this.pk = minDate;
        },
        disabledDate: (time) => {
          if (!this.pk == null) {
            return false;
          } else if ((time - this.pk) > 3 * 24 * 60 * 60 * 1000) {
            return true;
          }
          return false;
        },
      },
      resource: {
        config: {},
        page: [],
      },
      currIndicatorRow: null,
      resourceFormVisible: false,
    }
  },
  created() {
    this.getData()
  },
  watch: {
    data(val) {
      this.localData = JSON.parse(JSON.stringify(this.data))
      this.getData()
    },
  },
  methods: {
    addIndicatorItem() {
      if (this.form.indicatorPageSelected && this.form.indicatorPageSelected.length >= 6) {
        this.$message({
          message: '最多添加6个指标项',
          type: 'warning'
        });
        return
      }
      this.form.indicatorPageSelected.push({
        resourceClass: "",
        resourceId: null,
        indicatorName: "",
        itemName: "",
        key: "",
        unit: "",
        alias: "",
        config: {
          keyOptions: [],
          indicatorType: '',
          indicatorItemArr: ""
        }
      })
    },
    getData() {
      if (this.localData.config.hasSetting) {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
        this.form.showLabel = this.localData.showLabel
        this.form.frequency = this.localData.frequency
        this.form.timeRange = this.localData.config.timeRange
        this.form.fewHours = this.localData.config.fewHours
        this.form.dateTimeRange = this.localData.config.dateTimeRange
        this.form.indicatorPageSelected = this.localData.config.indicatorPageSelected
      } else {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
      }
    },
    getForm(callback) {
      this.$refs.form.validate((valid) => {
        if (valid) {
          callback(this.form)
        } else {
          callback(null);
        }
      })
    },
    timeRangeChange(val) {
      if (val === 'custom') {
        this.form.dateTimeRange = null
      } else if (val === 'few') {
        this.form.fewHours = 1
      }
    },
    keyChange(row) {
      // row.alias = row.config.resourceLabel + '-' + row.config.nameLabel + '-' + row.config.itemNameLabel + '-' + row.key
    },
    delRow(row, index) {
      this.form.indicatorPageSelected.splice(index, 1)
    },
    resourceChange(row, id, val) {
      if (row.resourceId == null) {
        row.resourceClass = ''
        row.indicatorName = ''
        row.itemName = ''
        row.key = ''
        row.unit = ''
        row.alias = ''
        row.config.keyOptions = []
        row.config.indicatorType = ''
        row.config.indicatorItemArr = ""
      } else if (row.resourceId == -1) {
        row.resourceClass = ''
        row.indicatorName = ''
        row.itemName = ''
        row.key = ''
        row.unit = ''
        row.alias = ''
        row.config.keyOptions = []
        row.config.indicatorType = ''
        row.config.indicatorItemArr = ""
      } else {
        row.resourceClass = val.metaClass
        row.indicatorName = ''
        row.itemName = ''
        row.key = ''
        row.unit = ''
        row.alias = ''
        row.config.keyOptions = []
        row.config.indicatorType = ''
        row.config.indicatorItemArr = ""
      }
    },
    resourceClassChange(row) {
      row.indicatorName = ''
      row.itemName = ''
      row.key = ''
      row.unit = ''
      row.alias = ''
      row.config.keyOptions = []
      row.config.indicatorType = ''
      row.config.indicatorItemArr = ""
    },
    indicatorItemChange(row, params) {
      console.log('indicatorItemChange');
      if (params) {
        if (params.indicator != null) {
          row.indicatorName = params.indicator.name
          const indicatorType = params.indicator.type
          row.config.keyOptions = []
          if (indicatorType == 'collection') {
            resourceService.getComponentsByIndicator({
              id: row.resourceId,
              indicatorList: [
                row.indicatorName
              ]
            }).then(res => {
              if (res.status == 200) {
                const data = res.data
                if (data != null && data[row.indicatorName] != null && data[row.indicatorName].length > 0) {
                  row.config.keyOptions = data[row.indicatorName].map(item => {
                    const keyStr = item.key
                    const index = keyStr.indexOf(':')
                    return {
                      label: keyStr.slice(index + 1),
                      value: keyStr.slice(0, index)
                    }
                  })
                }
              } else {
                this.$message.error(res.message);
                this.$errorTip(res.message)
              }
            })
          }
        }
        if (params.item != null) {
          row.itemName = params.item.name
          row.config.indicatorType = indicatorType
          row.config.indicatorItemArr = row.indicatorName + "." + row.itemName
        } else {
          row.itemName = ""
          row.config.indicatorType = indicatorType
          // row.config.indicatorItemArr = row.indicatorName
        }
      } else {
        row.indicatorName = ""
        row.itemName = ""
        row.config.keyOptions = []
        row.config.indicatorType = ''
        row.config.indicatorItemArr = ""
      }
      row.key = ""
      row.unit = ""
      row.alias = ""
    },
  },
};
