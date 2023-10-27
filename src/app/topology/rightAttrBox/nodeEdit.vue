<template>
  <el-form label-position="left" ref="form" :model="form" label-width="80px">
    <el-collapse class="collapse" @change="handleChange" v-model="name">
      <el-collapse-item title="基本信息" name="1">
        <el-form-item label="节点名称">
          <el-input @blur="updateNodeInfo" v-model="form.label"></el-input>
        </el-form-item>
        <el-form-item label="显示下标">
          <el-switch
            v-model="form.showLabel"
            active-color="#13ce66"
            inactive-color="#ff4949"
            :active-value="true"
            :inactive-value="false"
            @change="updateNodeInfo"
          >
          </el-switch>
        </el-form-item>
        <el-form-item label="节点图片">
          <img-setting
            :auto-commit="true"
            @change="updateNodeInfo"
            ref="imgSetting"
            v-model="form.img"
            :wh="50"
            :category="form.resourceClass"
            :popoverWidth="290"
          >
          </img-setting>
        </el-form-item>
        <el-form-item label="图片大小">
          <el-slider
            v-model="form.width"
            @change="updateNodeInfo"
            :min="50"
            :max="200"
          ></el-slider>
        </el-form-item>
        <el-form-item label="节点坐标">
          <div class="pos-input">
            <span class="label">X</span>
            <el-input-number
              v-model="form.x"
              @change="updateNodeInfo"
              label="描述文字"
              :controls="false"
              size="mini"
            ></el-input-number>
          </div>
          <div class="pos-input">
            <span class="label">Y</span>
            <el-input-number
              v-model="form.y"
              @change="updateNodeInfo"
              label="描述文字"
              :controls="false"
              size="mini"
            ></el-input-number>
          </div>
        </el-form-item>
      </el-collapse-item>
      <fragment v-if="!form.config.isSubgraph">
        <el-collapse-item title="资源信息" name="2">
          <el-form-item label="关联资源">
            <resource-select
              v-model="form.resourceId"
              @change="resourceChange"
              meta="network"
            ></resource-select>
          </el-form-item>
          <el-form-item v-if="form.resourceId" label="显示光圈">
            <el-switch
              v-model="form.showHalo"
              active-color="#13ce66"
              inactive-color="#ff4949"
              :active-value="true"
              :inactive-value="false"
              @change="showHaloChange"
            >
            </el-switch>
          </el-form-item>
          <el-form-item v-if="form.resourceId" label="性能指标">
            <indicator-config
              v-if="form.resourceId"
              :value="form.config.performance"
              :meta="form.resourceClass"
              @change="performanceSet"
            ></indicator-config>
            <!-- <el-input v-model="form.performance" @change="updateNodeInfo" /> -->
          </el-form-item>
          <!-- <el-form-item v-if="form.resourceId" label="阈值范围">
          <el-slider
            v-model="form.config.valueRange"
            range
            show-stops
            :max="10"
          >
          </el-slider>
        </el-form-item> -->
        </el-collapse-item>
        <el-collapse-item v-if="form.resourceId" title="TIP信息" name="3">
          <el-checkbox-group
            v-model="form.config.tipInfo"
            @change="updateNodeInfo"
          >
            <el-checkbox
              v-for="item in resourcePanel"
              :label="JSON.stringify({ name: item.name, label: item.label })"
              :key="item.id.toString()"
            >
              {{ item.label }}
            </el-checkbox>
          </el-checkbox-group>
        </el-collapse-item>
        <el-collapse-item title="右键菜单信息" name="4">
          <el-checkbox-group
            v-model="form.config.contextMenuInfo"
            @change="updateNodeInfo"
          >
            <el-checkbox label="仪表盘"></el-checkbox>
            <el-checkbox label="实时告警"></el-checkbox>
            <br />
            <el-checkbox label="Ping"></el-checkbox>
          </el-checkbox-group>
        </el-collapse-item>
      </fragment>
      <fragment v-else-if="form.config.isSubgraph">
        <el-collapse-item title="资源信息" name="2">
        </el-collapse-item>
      </fragment>
    </el-collapse>
  </el-form>
</template>

<script>
import service from "@/api/display/indicator.js";

import ResourceSelect from "@/app/components/resource/select/index.vue";
import ImgSetting from "@/app/components/imgSetting";
import IndicatorConfig from "@/app/topology/childComps/indicatorConfig.vue";

export default {
  name: "TopoNodeEdit",

  components: {
    ResourceSelect,
    ImgSetting,
    IndicatorConfig,
  },

  data() {
    return {
      name: ["1", "2", "3", "4"],
      form: {
        label: "",
        img: "",
        showLabel: "",
        width: 0,
        height: 0,
        x: "",
        y: "",
        showHalo: "",
        resourceId: null,
        resourceClass: "topology.default",
        config: {
          isSubgraph: false,
          performance: {},
          tipInfo: [],
          contextMenuInfo: [],
        },
      },
      resourcePanel: [],
    };
  },

  watch: {
    "form.resourceClass": {
      handler(val) {
        if (val) {
          service.list(val).then((res) => {
            if (res.data) {
              this.resourcePanel = res.data;
            }
          });
        }
      },
    },
  },

  mounted() {},

  methods: {
    updateForm(item) {
      console.log("🚀 ~ updateForm ~ item:", item)
      if (item) {
        // this.nodeInfo = item;
        this.form = {
          ...item,
          x: parseInt(item.x),
          y: parseInt(item.y),
        };
        // this.form.config = {
        //   performance: {},
        //   tipInfo: [],
        //   contextMenuInfo: [],
        //   ...this.form.config,
        // };
      } else {
        console.error(new Error("检测到 updateForm 方法 item 类型错误"));
      }
    },
    updateNodeInfo() {
      if (this.form.width) {
        this.form.height = this.form.width;
      }
      this.$emit("updateNodeInfo", this.form);
    },
    handleChange(val) {},
    showHaloChange(val) {
      this.updateNodeInfo();
    },
    resourceChange(id, val) {
      if (id === undefined) {
        this.form.resourceId = null;
        this.form.resourceClass = "";
      } else {
        this.form.resourceClass = val.metaClass;
      }
      this.updateNodeInfo();
    },
    performanceSet(val) {
      if (val) {
        this.form.config.performance.reverse = val.reverse;
        this.updateNodeInfo();
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.pos-input {
  ::v-deep .el-input-number--mini {
    width: 85px;
  }
}
</style>
