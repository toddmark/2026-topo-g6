import dataSourceService from '@/api/report/reportSetting/dataSourceService.js';
import JDBC from './dsType/JDBC.vue';
import PERFORMANCE from './dsType/PERFORMANCE.vue';
import { debounce } from "lodash";

export default {
  name: 'dataSourceDetail',
  components: {
    JDBC,
    PERFORMANCE
  },
  data() {
    return {
      id: null,
      form: {
        createdBy: "",
        createdTime: "",
        dsType: "",
        flag: "",
        id: 0,
        name: "",
        updatedBy: "",
        updatedTime: "",
      },
      rules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      dsForm: null,
    }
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
    this.id = this.$route.params.id
    this.getData()
  },
  methods: {
    getData() {
      dataSourceService.queryDataSourceById(this.id).then(res => {
        if(res.status == 200) {
          const data = res.data? res.data: {}
          this.form = {
            createdBy: data.createdBy,
            createdTime: data.createdTime,
            dsType: data.dsType,
            flag: data.flag,
            id: data.id,
            name: data.name,
            updatedBy: data.updatedBy,
            updatedTime: data.updatedTime,
          }
          if(this.form.dsType === 'JDBC') {
            this.dsForm = {
              dbType: data.dbType,
              description: data.description,
              url: data.url,
              username: data.username,
              password: data.password,
            }
          } else if(this.form.dsType === 'PERFORMANCE') {
            this.dsForm = {
              dbType: data.dbType,
              description: data.description,
            }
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
          name: "dataSource",
        },
        close: true,
      });
    },
    goEdit() {
      this.$toPage({
        name: 'dataSourceEdit',
        params: {
          id: this.id
        }
      }, true)
    },
    dataSourceAdd() {
      this.$toPage({
        name: 'dataSourceAdd'
      });
    },
  },
};
