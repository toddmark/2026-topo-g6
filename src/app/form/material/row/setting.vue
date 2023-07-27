<template>
  <!-- <el-collapse v-model="activeNames">
    <el-collapse-item title="显示" name="display"> -->
      <el-form label-width="70px">
        <el-form-item label="标识">
          <el-input v-model="element.name"></el-input>
        </el-form-item>
        <!-- <el-form-item label="名称">
          <el-input v-model="element.label"></el-input>
        </el-form-item> -->
        <el-form-item label="只读">
          <el-switch v-model="element.readonly"></el-switch>
        </el-form-item>
        <el-form-item label="隐藏">
          <el-switch v-model="element.hidden"></el-switch>
        </el-form-item>
        <el-form-item label="布局">
          <el-radio-group v-model="element.parameters.columns">
            <el-radio :label="1">一行一列</el-radio><el-radio :label="2">一行两列</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="element.description" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }"></el-input>
        </el-form-item>
      </el-form>
    <!-- </el-collapse-item>
  </el-collapse> -->
</template>

<script>
import settingMixins from "../settingMixins.js";
export default {
  mixins: [settingMixins],
  components: {},
  props: {
    element: {
      type: Object,
    },
    metaTemplate: {},
    metaClass: {},
  },
  data() {
    return {
    };
  },
  computed: {
  },
  created() { },
  watch: {
  },
  methods: {
  },
};
</script>
