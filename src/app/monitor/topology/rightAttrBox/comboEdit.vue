<template>
  <el-form label-position="left" ref="form" :model="form" label-width="80px">
    <el-collapse class="collapse" v-model="name">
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
        <el-form-item label="形式">
          <el-radio-group v-model="form.config.showType">
            <el-radio label="collapse">展开/收缩</el-radio>
            <el-radio :disabled="true" label="drilldown">下钻</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="颜色">
          <el-color-picker
            v-model="form.style.fill"
            show-alpha
            @change="updateNodeInfo"
            popper-class="combo-edit"
          ></el-color-picker>
        </el-form-item>
        <el-form-item label="节点图片">
          <img-setting
            :auto-commit="true"
            @change="updateNodeInfo"
            ref="imgSetting"
            v-model="form.collapsedImgUrl"
            :wh="50"
            :category="form.resourceClass"
            :popoverWidth="290"
          >
          </img-setting>
        </el-form-item>
        <el-form-item label="图片大小">
          <el-slider
            v-model="form.collapsedSubstituteIcon.width"
            @change="updateNodeInfo"
            :min="50"
            :max="100"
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
      <el-collapse-item title="资源信息" name="2">
        <el-form-item label="关联资源">
          <resource-select
            :disabled="true"
            v-model="form.resourceId"
            @change="resourceChange"
            meta="Resource"
              ignore="Subnet,Link"
          ></resource-select>
        </el-form-item>
      </el-collapse-item>
    </el-collapse>
  </el-form>
</template>

<script>
import ImgSetting from "@/app/components/imgSetting";
import ResourceSelect from "@/app/components/resource/select/index.vue";

export default {
  name: "ComboEdit",
  components: {
    ResourceSelect,
    ImgSetting,
  },
  data() {
    return {
      name: ["1", "2", "3", "4"],
      form: {
        label: "",
        config: { showType: "collapse" },
        style: {
          fill: "",
        },
        collapsedImgUrl: "",
        collapsedSubstituteIcon: {
          img: "",
          widht: "",
          height: "",
        },
        resourceId: null,
        resourceClass: "",
      },
    };
  },

  mounted() {},

  methods: {
    getFileName(originUrl) {
      if (originUrl.includes("/")) {
        return originUrl.split("/").at(-1);
      }
      return originUrl;
    },

    updateForm(item) {
      if (item) {
        // this.nodeInfo = item;
        this.form = {
          ...this.form,
          ...item,
          x: parseInt(item.x),
          y: parseInt(item.y),
        };
        this.form.collapsedImgUrl = this.getFileName(
          this.form.collapsedSubstituteIcon.img
        );
      } else {
        console.error(new Error("检测到 updateForm 方法 item 类型错误"));
      }
    },

    updateNodeInfo() {
      if (this.form.style.fill) {
        // 统一边线和底色样式： 该值在 form 表单中并不存在，但在 g6 画布中是分组的 border
        this.form.style.stroke = this.form.style.fill;
      }

      this.form.collapsedSubstituteIcon.img =
        "ops/api/v1/icon/download/" +
        (this.form.collapsedImgUrl || "topology_group_default");

      // 由于 updateForm 没有过滤需要的 schema 且编辑面板不控制分组的折叠状态，所以不应该回填到节点状态中
      if (this.form.collapsed !== undefined) {
        delete this.form.collapsed;
      }

      if (this.form.collapsedSubstituteIcon.width) {
        this.form.collapsedSubstituteIcon.height =
          this.form.collapsedSubstituteIcon.width;
      }

      this.$emit("updateNodeInfo", this.form);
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

<style lang="scss">
.combo-edit {
  .el-color-dropdown__link-btn {
    display: none;
  }
}
</style>
