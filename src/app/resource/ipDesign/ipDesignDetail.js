import ipManagementService from '@/api/ip/ipManagementService.js';
import ipDesignService from '@/api/ip/ipDesignService.js';
import imgSetting from '@/app/components/imgSetting'
import resourceMeta from '@/app/components/meta/resource/index.vue'
import { debounce } from "lodash";

export default {
  name: 'ipDesignDetail',
  components: {
    imgSetting,
    resourceMeta
  },
  data() {
    return {
      root: "",
      form: {
        id: null,
        ip: "",
        linkId: null,
        mac: "",
        resourceId: null,
        resourceClass: "",
        resourceName: "",
        portName: "",
        portStatus: "",
        connectedTo: {
          ip: "",
          resourceId: null,
          resourceClass: "",
          resourceName: "",
          portName: "",
          portStatus: ""
        },
        updatedTime: null
      },
      propertiesArray: [],
      rules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },      
      tableConfig: {
        selectMode: false,
        columns: [
          { name: "name", label: "标识", width: 100, isRequired: true, sortable: false },
          { name: "label", label: "名称", width: 120, type: 'template', sortable: false },
          { name: "dataType", label: "数据类型", width: 100, type:"enum", enum: 'meta_property_type', isRequired: true, sortable: false },
          { name: "length", label: "长度", width: 100, sortable: false },
          { name: "decimals", label: "小数位数", width: 100, sortable: false },
          { name: "notNull", label: "非空", width: 60, widthFixed: true, type: 'template', sortable: false },
          { name: "defaultValue", label: "默认值", width: 100, sortable: false },
          { name: "description", label: "描述", width: 100, sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true, sortable: false },
          { name: "updatedTime", label: "更新时间", type: Date, width: 100, sortable: false }
        ],
        sort: {},
      },
      ip1: undefined,
      ip2: undefined,
      ip3: undefined,
      ip4: undefined,
      ip5: undefined,
      ipDesignVisible: false,
      ipDesignForm: {
        // ipRangeStart: '',
        // ipRangeEnd: '',
        range: ''
      },
      ipDesignRules: {
      },
    }
  },
  watch: {
    "form.ip": {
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
    this.form.ip = this.$route.params.ip
    this.form.linkId = this.$route.query.linkId
    this.getIp()
  },
  methods: {
    getIp() {
      ipManagementService.getIp({
        ip: this.form.ip,
        linkId: this.form.linkId
      }).then(res => {
        if(res.status == 200) {
          this.form = res.data
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      this.$toPage({
        name: 'ipDesign'
      }, true)
    },
    createIP() {
      // this.ipDesignForm.ipRangeStart = this.form.ip
      // this.ipDesignForm.ipRangeEnd = ''
      // const ipRanges = this.ipDesignForm.ipRangeStart? this.ipDesignForm.ipRangeStart.split('.'): []
      // this.ip1 = ipRanges[0]||''
      // this.ip2 = ipRanges[1]||''
      // this.ip3 = ipRanges[2]||''
      // this.ip4 = ipRanges[3]||''
      // this.ip5 = this.ipDesignForm.ipRangeEnd
      // this.ipDesignVisible = true
      this.ipDesignForm.range = ''
      this.ipDesignVisible = true
    },
    focusValid(e, num) {
      e.target.value = e.target.value.replace(/[^\d]/g,'')
      if(parseInt(e.target.value) > 255) {
        e.target.value = '255'
      }
      if(num === 1 && parseInt(e.target.value) <= 0) {
        e.target.value = '1'
      } else if(num === 5 && parseInt(e.target.value) > 32) {
        e.target.value = '32'
      }
      if(e.key == '.') {
        if(e.target.value != undefined && e.target.value != null && e.target.value != '') {
          if(num === 1) {
            this.$refs.ip2.focus()
          } else if(num === 2) {
            this.$refs.ip3.focus()
          } else if(num === 3) {
            this.$refs.ip4.focus()
          } else if(num === 4) {
            this.$refs.ip5.focus()
          } else if(num === 5) {
            this.$refs.ip5.blur()
          }
        }
        return
      }
      if(e.target.value != undefined && e.target.value != null && e.target.value != '') {
        const inv = parseInt(e.target.value)
        if(num === 1) {
          if(inv != undefined && inv >= 100) {
            this.$refs.ip2.focus()
          }
        } else if(num === 2) {
          if(inv != undefined && inv >= 100) {
            this.$refs.ip3.focus()
          }
        } else if(num === 3) {
          if(inv != undefined && inv >= 100) {
            this.$refs.ip4.focus()
          }
        } else if(num === 4) {
          if(inv != undefined && inv >= 100) {
            this.$refs.ip5.focus()
          }
        } else if(num === 5) {
          if(inv != undefined && inv >= 100) {
            this.$refs.ip5.blur()
          }
        }
      }
      if(num === 1) {
        this.ip1 = e.target.value
      } else if(num === 2) {
        this.ip2 = e.target.value
      } else if(num === 3) {
        this.ip3 = e.target.value
      } else if(num === 4) {
        this.ip4 = e.target.value
      } else if(num === 5) {
        this.ip5 = e.target.value
      }
    },
    confirmIpDesign() {
      // if(this.ip1 == null || this.ip1 == '' || this.ip2 == null || this.ip2 == '' || this.ip3 == null || this.ip3 == '' 
      //   || this.ip4 == null || this.ip4 == '' || this.ip5 == null || this.ip5 == ''
      // ) {
      //   this.$message({
      //     message: '请输入完整的IP规划！',
      //     type: 'warning'
      //   });
      //   return
      // }
      // this.ipDesignForm.ipRangeStart = (this.ip1 || this.ip2 || this.ip3 || this.ip4)? this.ip1 + '.' + this.ip2 + '.' + this.ip3 + '.' + this.ip4: ''
      // this.ipDesignForm.ipRangeEnd = this.ip5
      ipDesignService.addIpDesign({
        ipRange: this.ipDesignForm.range
      }).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '保存成功',
            type: 'success'
          });
          this.ipDesignVisible = false
          this.ipDesignForm.range = ''
          this.getIpDesign()
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    }
  },
};