import { getTopologyAlarmConf, setTopologyAlarmConf } from "@/api/topology";
import AlarmLevelSlider from "./components/AlarmLevelSlider.vue";
import { copyObject } from "@/utils";
import { originConfigInit } from "../../constant";


export default {
  name: "TopoAlarmConfig",
  components: { AlarmLevelSlider },
  props: {
    topoConfig: {},
    topologyId: {
      type: Number,
    },
    parent: {
      type: Object,
    },
    alarmConf: {
      type: Array,
    },
    updateTopoConfig: {
      type: Function,
    },
    alarmLevel: {},
  },

  data() {
    const alarmConf = this.alarmConf.map((item) => ({
      ...item,
      alarmType: item.alarmType[0],
    }));

    return {
      dialogVisible: false,
      forms: { dataArray: copyObject(alarmConf) },
      alarmLevelOptions: [],
      rules: {
        title: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      stateTopoConfig: {},
    };
  },

  watch: {
    topoConfig: {
      handler (val) {
        if (this.stateTopoConfig === val) {
          return;
        }
        this.stateTopoConfig = copyObject(val);
      },
      immediate: true,
      deep:true,
    },
    // stateTopoConfig: {
    //   handler (val) {
    //     console.log(val)
    //     debugger;
    //   },
    //   immediate: true,
    //   deep:true,
    // },
    topologyId(newVal) {
      if (newVal) {
        // this.getConfig();
      }
    },
    alarmLevel(newVal) {
      const options = [];
      for (let item in this.alarmLevel) {
        options.push({
          label: this.alarmLevel[item].label,
          value: Number(item),
        });
      }
      this.alarmLevelOptions = options;
    },

    dialogVisible(newVal, oldVal) {
      if (newVal) {
        this.getConfig();
      }
    },

    alarmConf(newVal) {
      if (newVal) {
        const alarmConf = this.alarmConf.map((item) => ({
          ...item,
          alarmType: item.alarmType[0],
        }));
        this.forms = { dataArray: JSON.parse(JSON.stringify(alarmConf)) };
      }
    },
  },

  mounted() {
    this.forms = { dataArray: JSON.parse(JSON.stringify(this.alarmConf)) };
  },

  methods: {
    confirm() {
      // this.$emit("updateTopoConfig", "alarmType", this.stateTopoConfig.alarmType);
      // this.$emit("updateTopoConfig", "alarmLevel", this.stateTopoConfig.alarmLevel);
      if (this.forms.dataArray.length === 1) {
        this.$emit("updateTopoConfig", this.stateTopoConfig);
      }


      this.$refs.form.validate(async (valid) => {
        if (valid) {
          let params = structuredClone(this.forms.dataArray);
          console.log(`☢️ ~ confirm ~ this.forms.dataArray:`, this.forms.dataArray)
          params.map((item) => {
            item.alarmType =
              item.alarmType instanceof Array
                ? item.alarmType
                : [item.alarmType];
            item.topologyId = this.topologyId;
          });

          if (params.length === 0) {
            // 说明当前自定义标签全部被删除，那么需要填充默认系统标签
            params = [this.getDefaultAlarmConfig()];
          } else {
            // 说明当前有自定义，那么需要在最前面修改默认系统标签
            params[0] = this.getDefaultAlarmConfig();
          }

          this.$emit("updateTopoConfig", this.stateTopoConfig);
          this.$emit("updateTopoConfig", "alarmConf", params);
          this.dialogVisible = false;
          // 需要调用topo save，因为 topo.config.alarmConf 后端依赖该参数做查询
          this.parent.save(() => {
            //nothing only for hide message
          });
        } else {
          return false;
        }
      });
    },

    getDefaultAlarmConfig() {
      const defaultAlarmConfig = originConfigInit.alarmConf[0];
      defaultAlarmConfig.alarmLevel = this.alarmLevelToArray(this.stateTopoConfig.alarmLevel);
      defaultAlarmConfig.alarmType = this.stateTopoConfig.alarmType;
      return defaultAlarmConfig;
    },

    getConfig() {
      getTopologyAlarmConf(this.topologyId).then((res) => {
        if (res.status === 200) {
          if (res.data.length === 0) {
          } else {
            const forms = [];
            res.data.map((item) => {
              item.alarmType = item.alarmType || [];
              forms.push(item);
            });
            // 第一个元素是系统默认标签，不在自定义标签里展示，需要过滤
            this.forms.dataArray = forms;
          }
        }
      });
    },

    clickRow(type, index) {
      if (type === "+") {
        this.forms.dataArray.push({
          index: this.forms.dataArray.length + 1, // +1 是因为第一个元素为系统默认，第二个开始是自定义
          title: "",
          alarmLevel: [],
          alarmType: ["offline", "perf"],
          alarmStatus: "",
        });
      }

      if (type === "-") {
        this.forms.dataArray.splice(index, 1);
        // regen index
        this.forms.dataArray = this.forms.dataArray.map((item, index) => ({
          ...item,
          index: index.toString(),
        }));
      }
    },
    alarmEffectChange(val) {
      // this.$emit("updateTopoConfig", 'alarmEffect', val);
      this.stateTopoConfig.alarmEffect = val;
    },
    alarmLevelChange(val) {
      this.stateTopoConfig.alarmLevel = val;
      // this.$emit("updateTopoConfig", 'alarmLevel', val);
    },
    dataArrayLevelChange(form, val) {
      form.alarmLevel = this.alarmLevelToArray(val);
    },
    alarmArrayToNumber(alarmLevel) {
      if (Array.isArray(alarmLevel)) {
        return Number(alarmLevel[0]) || 1
      } else {
        return alarmLevel;
      }
    },

    /**
     * 将告警级别数字转换为包含该级别及其以上级别的数组
     * 用于设置告警过滤，数字越大级别越高
     * @param {number} alarmLevel - 告警级别 (1-5)
     * @returns {Array<string>} 包含该级别及其以上级别的数组
     */
    alarmLevelToArray(alarmLevel) {
      // 数字越小，告警级别越高，所以高级别应该包含低级别的告警
      const level = Number(alarmLevel);
      if (level < 1 || level > 5) {
        return [];
      }

      return Array.from({ length: 6 - level }, (_, i) => String(level + i));
    },
  },
};
