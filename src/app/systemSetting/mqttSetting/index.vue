<template>
  <div class="mqtt-container">
    <!-- -->
    <hite-button class="save-btn" @click="saveConfig">保存</hite-button>

    <hite-form
      :model="form"
      :rules="rules"
      label-position="right"
      label-width="140px"
      ref="form"
      class="content-form"
    >
      <hite-collapse class="mqtt-collapse">
        <hite-collapse-item title="转发设置" name="1">
          <main class="content">
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="开启转发">
                  <hite-checkbox v-model="form.enable"></hite-checkbox>
                </hite-form-item>
              </hite-col>

              <hite-col :span="12">
                <hite-form-item label="接收Topics">
                  <hite-input v-model="form.topics"></hite-input>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="接收地址">
                  <!-- <hite-checkbox v-model="form.name"></hite-checkbox> -->
                  <!-- 网管系统 -->
                  <hite-input
                    class="input-width"
                    v-model="form.fromUrl"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
              <hite-col :span="6">
                <hite-form-item label="用户名">
                  <hite-input
                    v-model="form.fromUsername"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
              <hite-col :span="6">
                <hite-form-item label="密码">
                  <hite-input
                    v-model="form.fromPassword"
                  ></hite-input>
                </hite-form-item>
              </hite-col>

              <hite-col :span="12">
                <hite-form-item label="目的地址">
                  <!-- <hite-checkbox v-model="form.name"></hite-checkbox> -->
                  <!-- 网管系统 -->
                  <hite-input
                    class="input-width"
                    v-model="form.toUrl"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
              <hite-col :span="6">
                <hite-form-item label="用户名">
                  <hite-input
                    v-model="form.toUsername"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
              <hite-col :span="6">
                <hite-form-item label="密码">
                  <hite-input
                    v-model="form.toPassword"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </main>
        </hite-collapse-item>

        <hite-collapse-item title="转发记录" name="2">
          <main class="content" style="height: 423px">
            <hite-main-table
              ref="table"
              v-model="tableConfig"
              :page="page"
              @load="getLog"
            >
              <template v-slot:row="data">
                <hite-enum
                  v-if="data.column.name == 'status'"
                  :class="getExecStatusColor(data.row.status)"
                  :value="data.row.status"
                  :options="[
                    { label: '失败', value: 0 },
                    { label: '成功', value: 1 },
                  ]"
                ></hite-enum>
                <span
                  v-if="data.column.name == 'status' && data.row.status === 0"
                  >{{ data.row.failCause }}</span
                >
              </template>
            </hite-main-table>
          </main>
        </hite-collapse-item>
      </hite-collapse>
    </hite-form>
  </div>
</template>

<script>
import mqttService from "@/api/systemSetting/mqtt/mqttService";

export default {
  name: "HportalMQTTIndex",

  data() {
    return {
      form: {},
      rules: {},
      page: [],

      tableConfig: {
        selectMode: false,
        propHeight: 300,
        refresh: {
          topics: "mqtt_log",
        },
        columns: [
          {
            name: "time",
            label: "时间",
            type: Date,
            width: 220,
            widthFixed: true,
          },
          {
            name: "topics",
            label: "topic",
            width: 150,
          },
          { name: "fromUrl", label: "接收地址", width: 200 },
          { name: "toUrl", label: "目的地址", width: 200 },
          {
            name: "status",
            label: "状态",
            type: "template",
            options: [
              { label: "成功", value: 1 },
              { label: "失败", value: 0 },
            ],
            width: 80,
          },
        ],
        sort: { column: "time", order: "desc" },
      },
    };
  },

  mounted() {
    this.initConfig();
  },

  methods: {
    getExecStatusColor(status) {
      if (status == "0") {
        return "red-column";
      } else if (status == "1") {
        return "green-column";
      }
    },

    initConfig() {
      mqttService.getConfig().then((res) => {
        if (res.status === 200) {
          this.form = res.data;
        }
      });
    },

    saveConfig() {
      mqttService.setConfig(this.form).then((res) => {
        if (res.status === 200) {
          this.$success(res.message);
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    getLog(config) {
      mqttService.getLog(config).then((res) => {
        if (res.status === 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.mqtt-container {
  padding: 12px;
}
.mqtt-collapse {
  .content {
    padding: 20px;
  }
}
.input-width {
  width: 75%;
}
.save-btn {
  margin-bottom: 10px;
}
</style>

<template>
  <div class="mqtt-container">
    <!-- -->
    <hite-button class="save-btn" @click="saveConfig">保存</hite-button>

    <hite-form
      :model="form"
      :rules="rules"
      label-position="right"
      label-width="140px"
      ref="form"
      class="content-form"
    >
      <hite-collapse class="mqtt-collapse">
        <hite-collapse-item title="转发设置" name="1">
          <main class="content">
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="开启转发">
                  <hite-checkbox v-model="form.enable"></hite-checkbox>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="接收地址">
                  <!-- <hite-checkbox v-model="form.name"></hite-checkbox> -->
                  <!-- 网管系统 -->
                  <hite-input
                    class="input-width"
                    v-model="form.fromUrl"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
            </hite-row>

            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="接收Topics">
                  <hite-input v-model="form.topics"></hite-input>
                </hite-form-item>
              </hite-col>

              <hite-col :span="12">
                <hite-form-item label="目的地址">
                  <!-- <hite-checkbox v-model="form.name"></hite-checkbox> -->
                  <!-- 网管系统 -->
                  <hite-input
                    class="input-width"
                    v-model="form.toUrl"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </main>
        </hite-collapse-item>

        <hite-collapse-item title="转发记录" name="2">
          <main class="content" style="height: 423px">
            <hite-main-table
              ref="table"
              v-model="tableConfig"
              :page="page"
              @load="getLog"
            >
              <template v-slot:row="data">
                <hite-enum
                  v-if="data.column.name == 'status'"
                  :class="getExecStatusColor(data.row.status)"
                  :value="data.row.status"
                  :options="[
                    { label: '失败', value: 0 },
                    { label: '成功', value: 1 },
                  ]"
                ></hite-enum>
                <span
                  v-if="data.column.name == 'status' && data.row.status === 0"
                  >{{ data.row.failCause }}</span
                >
              </template>
            </hite-main-table>
          </main>
        </hite-collapse-item>
      </hite-collapse>
    </hite-form>
  </div>
</template>

<script>
import mqttService from "@/api/systemSetting/mqtt/mqttService";

export default {
  name: "HportalMQTTIndex",

  data() {
    return {
      form: {},
      rules: {},
      page: [],

      tableConfig: {
        selectMode: false,
        propHeight: 300,
        refresh: {
          topics: "mqtt_log",
        },
        columns: [
          {
            name: "time",
            label: "时间",
            type: Date,
            width: 220,
            widthFixed: true,
          },
          {
            name: "topics",
            label: "topic",
            width: 150,
          },
          { name: "fromUrl", label: "接收地址", width: 200 },
          { name: "toUrl", label: "目的地址", width: 200 },
          {
            name: "status",
            label: "状态",
            type: "template",
            options: [
              { label: "成功", value: 1 },
              { label: "失败", value: 0 },
            ],
            width: 80,
          },
        ],
        sort: { column: "time", order: "desc" },
      },
    };
  },

  mounted() {
    this.initConfig();
  },

  methods: {
    getExecStatusColor(status) {
      if (status == "0") {
        return "red-column";
      } else if (status == "1") {
        return "green-column";
      }
    },

    initConfig() {
      mqttService.getConfig().then((res) => {
        if (res.status === 200) {
          this.form = res.data;
        }
      });
    },

    saveConfig() {
      mqttService.setConfig(this.form).then((res) => {
        if (res.status === 200) {
          this.$success(res.message);
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    getLog(config) {
      mqttService.getLog(config).then((res) => {
        if (res.status === 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.mqtt-container {
  padding: 12px;
}
.mqtt-collapse {
  .content {
    padding: 20px;
  }
}
.input-width {
  width: 75%;
}
.save-btn {
  margin-bottom: 10px;
}
</style>
