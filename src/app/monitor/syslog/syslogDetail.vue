
<template>
  <div class="container trapDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源名称" prop="resourceId">
                      <resource-picker
                        v-model="form.resourceId"
                        :meta="'Resource'"
                        :readonly="true"
                        :composeData="getDefaultResource"
                      ></resource-picker>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="资源类型" prop="resourceClass">
                      <resource-meta
                        v-model="form.resourceClass"
                        :root="root"
                        :disabled="true"
                      ></resource-meta>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="管理IP" prop="manageIp">
                      <hite-input :value="form.manageIp != null && form.manageIp !== ''? form.manageIp: form.ip" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="接收时间" prop="time">
                      <hite-input
                        :value="formatterTime(form.collectTime)"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="等级" prop="protocol">
                      <hite-select v-model="form.level" disabled>
                        <el-option
                          v-for="(item, index) in syslogLevel"
                          :label="item"
                          :key="index"
                          :value="index"
                        />
                      </hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="类型" prop="community">
                      <hite-select
                        v-model="form.type"
                        :options="syslogType"
                        disabled
                      >
                        <el-option
                          v-for="(item, index) in syslogType"
                          :key="index"
                          :label="item"
                          :value="index"
                        />
                      </hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="日志信息" name="2">
              <main class="content">
                <hite-form-item label="日志内容" prop="properties">
                  <el-input
                    type="textarea"
                    :rows="2"
                    v-model="form.content"
                    readonly
                  >
                  </el-input>
                </hite-form-item>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script>
import syslogSettingService from "@/api/monitor/syslogSettingService.js";
import resourceMeta from "@/app/components/meta/resource/index.vue";
import resourcePicker from "@/app/components/resource/picker/index.vue";
import utils from "@/utils/utils.js";
import { syslogLevel, syslogType } from "../moSetting/sampling/constant";
import { debounce } from "lodash";

export default {
  name: "HportalSyslogDetail",
  components: {
    resourceMeta,
    resourcePicker,
  },
  data() {
    return {
      syslogLevel,
      syslogType,
      root: "",
      form: {
        community: "",
        flag: 1,
        id: null,
        ip: "",
        resourceClass: "",
        resourceId: null,
        oid: "",
        collectTime: null,
        type: "",
        variable: {},
        version: "",
      },
      variableList: [],
      tableConfig: {
        selectMode: false,
        columns: [
          { name: "key", label: "键", width: 120, sortable: false },
          { name: "value", label: "值", width: 120, sortable: false },
          { name: "description", label: "描述", width: 180, sortable: false },
        ],
        sort: {},
      },
      snmpOptions: [
        {
          label: "V1",
          value: "V1",
        },
        {
          label: "V2C",
          value: "V2C",
        },
      ],
      oids: [],
      oidOptions: [],
    };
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
    this.form.id = this.$route.params.id;
    this.getSyslog();
  },

  mounted() {},

  methods: {
    goback() {
      this.$toPage(
        {
          name: "syslog",
        },
        true
      );
    },
    getSyslog() {
      syslogSettingService.syslogId(this.form.id).then((res) => {
        this.form = res.data;
      });
    },
    formatterTime(time) {
      if (!time) {
        return "";
      }
      return utils.timestampToString(time, "YYYY-MM-dd HH:mm:ss");
    },
    getDefaultResource() {
      return this.__getDefaultResourceLabel(this.form);
    },
  },
};
</script>

<style lang="scss" scoped>
</style>
