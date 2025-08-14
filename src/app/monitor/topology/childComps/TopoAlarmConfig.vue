<template>
  <div>
    <!-- -->
    <hite-dialog
      title="拓扑告警设置"
      :visible.sync="dialogVisible"
      width="1000px"
      @close="dialogVisible = false"
    >
      <hite-form
        class="topo-alarm-set"
        label-position="right"
        label-width="140px"
        ref="form"
        :model="forms"
      >
        <hite-row
          class="topo-alarm-set-row"
          v-for="(form, index) in forms.dataArray"
          :key="index"
        >
          <hite-col :span="10">
            <hite-form-item
              :label="`${index + 1}. 标       题`"
              :prop="`dataArray.${index}.title`"
              :rules="rules.title"
            >
              <hite-input v-model="form.title" :maxlength="8" />
            </hite-form-item>
            <hite-form-item label="告警等级">
              <hite-select
                v-model="form.alarmLevel"
                :options="alarmLevelOptions"
                multiple
              />
            </hite-form-item>
          </hite-col>
          <hite-col :span="14">
            <hite-form-item class="form-item-alarm-type" label="告警类型">
              <hite-checkbox-group v-model="form.alarmType">
                <hite-checkbox key="offline" label="offline">离线告警</hite-checkbox>
                <hite-checkbox key="perf" label="perf">性能告警</hite-checkbox>
                <hite-checkbox key="syslog" label="syslog">Syslog告警</hite-checkbox>
                <hite-checkbox key="trap" label="trap">Trap告警</hite-checkbox>
              </hite-checkbox-group>
            </hite-form-item>
            <hite-form-item label="告警状态">
              <hite-radio-group
                v-model="form.alarmStatus"
                :options="[
                  { label: '不限', value: '' },
                  { label: '当前告警', value: 'ALARM' },
                  { label: '历史告警', value: 'RECOVER' },
                ]"
              />
            </hite-form-item>
          </hite-col>
          <div class="operate-btn">
            <i
              v-if="
                index === forms.dataArray.length - 1 &&
                forms.dataArray.length < 4
              "
              class="add-row el-icon-plus"
              @click="clickRow('+', index)"
            ></i>
            <i
              v-if="forms.dataArray.length !== 1"
              class="add-row el-icon-minus"
              @click="clickRow('-', index)"
            ></i>
          </div>
        </hite-row>
      </hite-form>
      <span slot="footer" class="dialog-footer">
        <hite-button @click="dialogVisible = false" type="plain"
          >取消</hite-button
        >
        <hite-button @click="confirm">确认</hite-button>
      </span>
    </hite-dialog>
  </div>
</template>

<script>
import { getTopologyAlarmConf, setTopologyAlarmConf } from "@/api/topology";
export default {
  name: "TopoAlarmConfig",
  props: {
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
      forms: { dataArray: JSON.parse(JSON.stringify(alarmConf)) },
      alarmLevelOptions: [],
      rules: {
        title: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
    };
  },

  watch: {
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
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          const params = structuredClone(this.forms.dataArray);
          params.map((item) => {
            item.alarmType = item.alarmType instanceof Array ? item.alarmType : [item.alarmType];
            item.topologyId = this.topologyId;
          });

          this.$emit("updateTopoConfig", params);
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
            this.forms.dataArray = forms;
          }
        }
      });
    },

    clickRow(type, index) {
      if (type === "+") {
        this.forms.dataArray.push({
          index: this.forms.dataArray.length.toString(),
          title: "",
          alarmLevel: [],
          alarmType: ['offline', 'perf'],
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
  },
};
</script>

<style lang="scss" scoped>
.topo-alarm-set {
  padding: 15px;
  position: relative;
  &-row {
    &:last-child {
      border: none;
    }
    border-bottom: 1px solid var(--basic-border-color);
    padding-bottom: 5px;
    margin-bottom: 10px;
  }
  .operate-btn {
    position: absolute;
    right: 20px;
    bottom: 10px;
    .add-row {
      height: 32px;
      width: 32px;
      line-height: 32px;
      color: var(--basic-font-color);
      font-weight: 600;
      text-align: center;
      font-size: 14px;
      border-radius: 4px 4px 4px 4px;
      border: 1px solid var(--basic-border-color);
      cursor: pointer;
    }
  }
}

.form-item-alarm-type {
  ::v-deep {
    .el-checkbox-group {
      display: flex;
      flex-wrap: wrap;
      .el-checkbox {
        line-height: 32px;
      }
    }
  }
}
</style>
