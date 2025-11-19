<template>
  <hite-form
    label-position="left"
    ref="form"
    :model="form"
    label-width="80px"
    class="combo-edit"
  >
    <el-collapse class="collapse" v-model="name">
      <el-collapse-item title="基本信息" name="1">
        <hite-form-item label="组名称" iStyle=".">
          <el-input maxlength="20" @blur="updateNodeInfo" v-model="form.label"></el-input>
        </hite-form-item>
        <hite-form-item label="图元logo" iStyle=".">
          <img-setting
            :auto-commit="true"
            @change="updateNodeInfo"
            ref="imgSetting"
            v-model="form.collapsedImgUrl"
            :wh="32"
            :category="'topology.group' || form.resourceClass"
            :popoverWidth="290"
          >
          </img-setting>
        </hite-form-item>
        <hite-form-item label="名称位置" iStyle=".">
          <el-radio-group
            v-model="form.config.labelPos"
            @input="updateNodeInfo"
          >
            <el-radio label="inner">框内</el-radio>
            <el-radio
              label="outer"
              :disabled="
                form.config.labelPos === 'inner' &&
                form.config.labelDir === 'mid'
              "
              >框外</el-radio
            >
          </el-radio-group>
        </hite-form-item>

        <hite-form-item label="文本颜色" iStyle=".">
          <hite-color-picker
            v-model="form.style.labelColor"
            @change="updateNodeInfo"
            class="combo-edit-picker"
          ></hite-color-picker>
        </hite-form-item>

        <hite-form-item label="文本大小" iStyle=".">
          <hite-input-number
            controls-position="right"
            @change="updateNodeInfo"
            v-model="form.config.fontSize"
            :min="12"
            :max="50"
          />
        </hite-form-item>

        <hite-form-item label="文本位置" iStyle=".">
          <hite-select v-model="form.config.labelDir" @change="updateNodeInfo">
            <el-option
              v-for="item in labelDir"
              :key="item.value"
              :value="item.value"
              :label="item.label"
              :hidden="item.value === 'mid' && form.config.labelPos === 'outer'"
            >
            </el-option>
          </hite-select>
        </hite-form-item>

        <hite-form-item label="组内边距" iStyle=".">
          <el-input-number
            controls-position="right"
            @change="updateNodeInfo"
            v-model="form.config.padding"
            :min="1"
            :max="1000"
          />
        </hite-form-item>

        <hite-form-item label="组背景色" iStyle=".">
          <hite-color-picker
            v-model="form.style.fill"
            @change="updateNodeInfo"
            class="combo-edit-picker"
          ></hite-color-picker>
        </hite-form-item>
        <hite-form-item label="图元大小" iStyle=".">
          <el-slider
            v-model="form.collapsedSubstituteIcon.width"
            class="topo-edit-slider"
            @change="updateNodeInfo"
            :min="50"
            :max="100"
          />
        </hite-form-item>
        <hite-form-item label="节点坐标" iStyle=".">
          <div class="pos-input">
            <span class="label">X</span>
            <el-input-number
              :disabled="form.config.isLock"
              v-model="form.x"
              @change="updateNodeInfo"
              label="描述文字"
              :controls="false"
              size="mini"
              :min="-9999"
              :max="9999"
            ></el-input-number>
          </div>
          <div class="pos-input">
            <span class="label">Y</span>
            <el-input-number
              :disabled="form.config.isLock"
              v-model="form.y"
              @change="updateNodeInfo"
              label="描述文字"
              :controls="false"
              size="mini"
              :min="-9999"
              :max="9999"
            ></el-input-number>
          </div>
        </hite-form-item>
        <hite-form-item label="锁定位置">
          <hite-switch
            v-model="form.config.isLock"
            :active-value="true"
            :inactive-value="false"
            @change="updateNodeInfo"
          >
          </hite-switch>
        </hite-form-item>
      </el-collapse-item>
      <!-- <el-collapse-item title="资源信息" name="2">
        <hite-form-item label="关联资源" iStyle=".">
          <resource-picker
            :disabled="true"
            v-model="form.resourceId"
            @change="resourceChange"
            meta="Resource"
            ignore="Subnet,Link"
          ></resource-picker>
        </hite-form-item>
      </el-collapse-item> -->
    </el-collapse>
  </hite-form>
</template>

<script>
import ImgSetting from "@/app/components/imgSetting";
import resourcePicker from "@/app/components/resource/picker/index.vue";
import { defaultComboPadding } from "./utils/constant";

export default {
  name: "ComboEdit",
  components: {
    resourcePicker,
    ImgSetting,
  },
  data() {
    return {
      name: ["1", "2", "3", "4"],
      form: {
        label: "",
        config: { labelPos: "inner", fontSize: 12, padding: defaultComboPadding },
        style: {
          fill: "",
          labelColor: "",
        },
        collapsedImgUrl: "",
        collapsedSubstituteIcon: {
          img: "",
          widht: "",
          height: "",
        },
        resourceId: null,
        resourceClass: "icon.topology.group",
      },
      labelDir: [
        {
          label: "左上",
          value: "left-top",
        },
        {
          label: "左中",
          value: "left-mid",
        },
        {
          label: "左下",
          value: "left-bottom",
        },
        {
          label: "中上",
          value: "mid-top",
        },
        {
          label: "正中",
          value: "mid",
        },
        {
          label: "中下",
          value: "mid-bottom",
        },
        {
          label: "右上",
          value: "right-top",
        },
        {
          label: "右中",
          value: "right-mid",
        },
        {
          label: "右下",
          value: "right-bottom",
        },
      ],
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
        this.form = {
          ...this.form,
          ...item,
          x: parseInt(item.x),
          y: parseInt(item.y),
          config: {
            ...this.form.config,
            ...item.config,
          },
        };

        this.form.collapsedImgUrl = this.getFileName(
          this.form.collapsedSubstituteIcon.img
        );

        if (this.form.labelCfg.style.fill) {
          this.form.style.labelColor = this.form.labelCfg.style.fill;
        }
      } else {
        console.error(new Error("检测到 updateForm 方法 item 类型错误"));
      }
    },

    updateNodeInfo() {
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

      if (this.form.style.fill) {
        // 统一边线和底色样式： 该值在 form 表单中并不存在，但在 g6 画布中是分组的 border
        this.form.style.stroke = this.form.style.fill;
      }

      if (this.form.style.labelColor) {
        this.form.labelCfg.style.fill = this.form.style.labelColor;
      }

      if (this.__isNotEmpty(this.form.config.padding)) {
        this.form.padding = this.form.config.padding;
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
.combo-edit-picker {
  ::v-deep .font-color-outer-wrapper {
    width: 180px;
    height: 32px;
  }
  ::v-deep .color-eye {
    width: 170px;
  }
}
</style>

<style lang="scss">
</style>
