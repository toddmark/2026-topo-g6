<template>
  <div>
    <hite-dialog title="同步筛选" :visible.sync="visible" width="70%" top="10vh" @close="closeSync">
      <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form"
        class="content-form">
        <main class="sync-dialog-content">
          <hite-col :span="24">
            <!-- for justify -->
            <div style="padding-right: 95px;">
              <el-alert class="top-tip-text" title="提示：通过配置网段和类型范围对自动发现出来的资源进行筛选,符合条件的资源才会同步到当前拓扑图中" type="info"
                show-icon :closable="false" />
            </div>
            <hite-form-item label="IP范围">
              <hite-ip-range ref="syncIpNetwork" v-model="form.syncIp" :multiple="true" :inputMaxWidth="222"
                :modes="['subnet', 'range']"></hite-ip-range>
            </hite-form-item>
          </hite-col>
          <hite-col :span="24">
            <hite-form-item label="类型范围" prop="resourceClass" key="resourceClass">
              <meta-resource v-model="form.syncResourceClass" :multiple="true" :panelMode="true" checkedChildren
                class="sync-setting-resource" ignore="Link,Subnet,hubDevice"
                :hideNumber="true"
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

  mounted() { },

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

<style lang="scss">
.sync-dialog-content {
  padding: 20px;
  height: 400px;

  .top-tip-text {
    margin-left: 56px;
    margin-bottom: 4px;
    color: rgba(38, 38, 38, 1);

    &.el-alert--info {
      background-color: rgba(20, 137, 244, 0.10);
    }

    .el-alert__icon {
      &:before {
        color: rgba(57, 173, 255, 1);
      }
    }

    .el-alert__title {
      color: var(--basic-font-color);
      font-size: 14px;
    }
  }
}

.sync-setting-resource {
  .el-cascader-menu__wrap {
    height: 304px;
  }
}
</style>
