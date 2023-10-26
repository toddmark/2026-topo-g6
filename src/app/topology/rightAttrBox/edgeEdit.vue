<template>
  <el-form label-position="left" ref="form" :model="form" label-width="80px">
    <hite-collapse class="collapse" @change="handleChange">
      <hite-collapse-item title="基本信息" name="1">
        <el-form-item label="链路名称">
          <el-input @blur="updateNodeInfo" v-model="form.label"></el-input>
        </el-form-item>
        <el-form-item label="线条形状">
          <el-select
            v-model="form.shape"
            @change="updateNodeInfo"
            placeholder="请选择"
            :disabled="form.shape === 'quadratic'"
          >
            <el-option
              v-for="item in shapeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              :disabled="item.disabled"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="实/虚线">
          <el-select
            v-model="form.style.lineDash"
            @change="updateNodeInfo"
            placeholder="请选择"
          >
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <!-- <el-form-item label="箭头">
          <el-select
            v-model="form.config.arrow"
            placeholder="请选择"
            :disabled="true"
          >
            <el-option
              v-for="item in arrowOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-form-item> -->
        <el-form-item label="粗细">
          <el-slider
            v-model="form.style.lineWidth"
            @change="updateNodeInfo"
            :step="0.1"
            :min="1"
            :max="4"
          ></el-slider>
        </el-form-item>
      </hite-collapse-item>
      <hite-collapse-item title="资源信息" name="2">
        <el-form-item label="关联资源">
          <resource-select
            meta="Link"
            v-model="form.resourceId"
            @change="resourceChange"
          ></resource-select>
        </el-form-item>
      </hite-collapse-item>
    </hite-collapse>
  </el-form>
</template>

<script>
import ResourceSelect from "@/app/components/resource/select/index.vue";
import { edgesToG6 } from "../g6Assets/utils";

export default {
  name: "TopoEdgeEdit",
  components: {
    ResourceSelect,
  },

  data() {
    return {
      name: ["1", "2", "3", "4"],
      shapeOptions: [
        { value: "line", label: "直线" },
        { value: "arc", label: "弧线" },
        { value: "polyline", label: "折线" },
        { value: "quadratic", label: "平行边", disabled: true, },
        { value: "cubic", label: "三次贝塞尔曲线" },
      ],
      typeOptions: [
        { value: 1, label: "实线" },
        { value: 4, label: "虚线" },
      ],
      arrowOptions: [
        { value: 1, label: "无" },
        { value: 2, label: "双向箭头" },
        { value: 3, label: "单向箭头-起点" },
        { value: 4, label: "单向箭头-终点" },
      ],
      form: {
        label: "",
        shape: "",
        config: {
          arrow: "",
        },
        style: {
          lineWidth: 1,
          lineDash: 1,
        },
      },
      topoConfig: {},
    };
  },

  mounted() {},

  methods: {
    updateForm(item, topoConfig) {
      this.topoConfig = topoConfig;
      if (item) {
        this.form = { ...item };
        if (!this.form.config) {
          this.form.config = {
            arrow: "",
          };
        }
      } else {
        console.error(new Error("检测到 updateForm 方法 item 类型错误"));
      }
    },
    handleChange(val) {},
    updateNodeInfo() {
      // 更新单个节点的画布信息
      const result = edgesToG6([this.form], this.topoConfig)[0];
      this.$emit("updateNodeInfo", result);
    },
    resourceChange(id, val) {
      this.form.resourceClass = val.metaClass;
      this.updateNodeInfo();
    },
  },
};
</script>

<style lang="scss" scoped>
</style>
