<template>
  <div>
    <hite-dialog
      title="同步设置"
      :visible.sync="visible"
      width="70%"
      top="10vh"
      @close="closeSync"
    >
      <hite-form
        :model="form"
        :rules="rules"
        label-position="right"
        label-width="120px"
        ref="form"
        class="content-form"
      >
        <main class="content">
          <hite-col :span="24">
            <hite-form-item label="网段同步">
              <hite-ip-range
                ref="syncIpNetwork"
                v-model="form.syncIp"
                :multiple="true"
                :inputMaxWidth="222"
                :modes="['subnet', 'range']"
              ></hite-ip-range>
            </hite-form-item>
          </hite-col>
          <hite-col :span="24">
            <hite-form-item
              label="类型同步"
              prop="resourceClass"
              key="resourceClass"
            >
              <meta-resource
                v-model="form.syncResourceClass"
                :multiple="true"
                :panelMode="true"
                checkedChildren
                class="sync-setting-resource"
                ignore="Link,Subnet,hubDevice"
              ></meta-resource>
            </hite-form-item>
          </hite-col>
        </main>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSync">取消</hite-button>
        <hite-button @click="confirmSync">确认</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import metaResource from "@/app/components/meta/resource/index.vue";
export default {
  name: "HportalSyncDialog",

  components: {
    metaResource,
  },

  props: {
    config: Object,
  },

  data() {
    return {
      visible: false,

      form: {
        syncResourceClass: null,
        syncIp: null,
      },
      rules: {
        protocol: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
    };
  },
  watch: {
    config(newVal) {
      this.form = newVal;
    },
  },

  mounted() {},

  methods: {
    confirmSync() {
      this.$emit("updateTopoConfig", this.form);
      this.visible = false;
    },
    closeSync() {
      this.visible = false;
    },
  },
};
</script>

<style lang="scss" scoped>
.content {
  padding: 20px;
  height: 400px;
}
.sync-setting-resource {
  ::v-deep .el-cascader-menu__wrap {
    height: 304px;
  }
}
</style>
