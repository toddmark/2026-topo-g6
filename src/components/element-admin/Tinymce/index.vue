<template>
  <div
    :class="{ fullscreen: fullscreen }"
    class="tinymce-container"
    :style="{ width: containerWidth }"
  >
    <textarea :id="tinymceId" class="tinymce-textarea" />
    <!-- <div class="editor-custom-btn-container">
      <editorImage color="#1890ff" class="editor-upload-btn" @successCBK="imageSuccessCBK" />
    </div> -->
  </div>
</template>

<script>
import { mapState } from "vuex";
import { upload } from "@/utils/upload";
/**
 * docs:
 * https://panjiachen.github.io/vue-element-admin-site/feature/component/rich-editor.html#tinymce
 */
//import editorImage from './components/EditorImage'
import plugins from "./plugins";
import toolbar from "./toolbar";
import load from "./dynamicLoadScript";
import { body_class, themeMap } from "./config";

// why use this cdn, detail see https://github.com/PanJiaChen/tinymce-all-in-one
// const tinymceCDN = 'https://cdn.jsdelivr.net/npm/tinymce-all-in-one@4.9.3/tinymce.min.js'
const tinymceCDN = "/static/js/tinymce/tinymce.min.js";

export default {
  name: "Tinymce",
  //components: { editorImage },
  props: {
    id: {
      type: String,
      default: function () {
        return (
          "vue-tinymce-" +
          +new Date() +
          ((Math.random() * 1000).toFixed(0) + "")
        );
      },
    },
    value: {
      type: String,
      default: "",
    },
    toolbar: {
      type: Array,
      required: false,
      default() {
        return [];
      },
    },
    menubar: {
      type: String,
      default: "file insert view format table",
    },
    height: {
      type: [Number, String],
      required: false,
      default: 360,
    },
    width: {
      type: [Number, String],
      required: false,
      default: "auto",
    },
    isReadOnly: {
      type: Boolean,
      default: false
    },
    category: {
      type: String,
      default: "kb",
    },
  },
  data() {
    return {
      hasInit: false,
      tinymceId: this.id,
      fullscreen: false,
      languageTypeList: {
        en: "en",
        zh: "zh-Hans",
        es: "es_MX",
        ja: "ja",
      },
    };
  },
  computed: {
    ...mapState({
      theme: (state) => state.app.theme,
    }),
    containerWidth() {
      const width = this.width;
      if (/^[\d]+(\.[\d]+)?$/.test(width)) {
        // matches `100`, `'100'`
        return `${width}px`;
      }
      return width;
    },
  },
  watch: {
    value(val) {
      // 初始化完成
      if (this.hasInit) {
        // 获得tinymceId内部值
        const innerVal = window.tinymce.get(this.tinymceId).getContent();

        // 判断当前内部的值和外部传入的值是否相等
        // 相等则value的是由tinymce触发
        // 不相等则value是由代码触发传入
        if (innerVal !== val) {
          this.$nextTick(() =>
            window.tinymce.get(this.tinymceId).setContent(val || "")
          );
        }
      }
    },
    theme: {
      handler(val) {
        this.changeTheme(val);
      },
    },
  },
  mounted() {
    this.init();
  },
  activated() {
    if (window.tinymce) {
      this.initTinymce();
    }
  },
  deactivated() {
    this.destroyTinymce();
  },
  beforeDestroy() {
    this.destroyTinymce();
  },
  methods: {
    init() {
      // dynamic load tinymce from cdn
      load(tinymceCDN, (err) => {
        this.$emit("load-finish");
        if (err) {
          this.$emit("load-fail");
          this.$message.error(err.message);
          return;
        }
        this.$emit("load-success");
        this.initTinymce();
      });
    },
    initTinymce() {
      const _this = this;
      const { theme } = this;
      const themeCfg = themeMap[theme];
      window.tinymce.init({
        // mode : "specific_textareas",
        // editor_selector : "mceEditor",
        selector: `#${this.tinymceId}`,
        language: this.languageTypeList["zh"],
        height: this.height,
        readonly: this.isReadOnly,
        body_class,
        object_resizing: false,
        toolbar: this.toolbar.length > 0 ? this.toolbar : toolbar,
        menubar: this.menubar,
        plugins: plugins,
        end_container_on_empty_block: true,
        powerpaste_word_import: "clean",
        code_dialog_height: 450,
        code_dialog_width: 1000,
        advlist_bullet_styles: "square",
        paste_data_images: true,
        advlist_number_styles: "default",
        imagetools_cors_hosts: ["www.tinymce.com", "codepen.io"],
        link_title: false,
        link_type_dialog: false,
        link_context_toolbar: true,
        link_quicklink: true,
        link_assume_external_targets: false,
        target_list: false,
        link_target_list: false,
        relative_urls: true,
        remove_script_host: true,
        quickbars_insert_toolbar: 'quicklink quickimage quicktable',
        extended_valid_elements: 'a[href|rel|class]',
        valid_elements: '*[*],a[href|rel|class]',
        custom_elements: 'a',
        nonbreaking_force_tab: true,
        images_upload_handler: async (blobInfo, succFun, failFun) => {
          const file = blobInfo.blob();
          const ifFileType = file instanceof File;

          if (!ifFileType) {
            return;
          }

          const { status, data, message } = await upload({ file, category: this.category });

          if (status === "fulfilled") {
            succFun(`ops/api/v1/icon/download/${data}`);
          } else {
            failFun(message);
          }
        },
        init_instance_callback: (editor) => {
          if (_this.value) {
            editor.setContent(_this.value);
          }
          _this.hasInit = true;
          editor.on("NodeChange Change KeyUp SetContent", () => {
            this.$emit("input", editor.getContent());
          });
        },
        setup(editor) {
          editor.on("FullscreenStateChanged", (e) => {
            _this.fullscreen = e.state;
          });

          editor.on("init", function (e) {
            // 获取右下角字的DOM,初始化默认点击一下
            const wordCountButton = document.querySelector(
              "button.tox-statusbar__wordcount"
            );
            if (wordCountButton) {
              wordCountButton.click();
            }
          });
        },
        // it will try to keep these URLs intact
        // https://www.tiny.cloud/docs-3x/reference/configuration/Configuration3x@convert_urls/
        // https://stackoverflow.com/questions/5196205/disable-tinymce-absolute-to-relative-url-conversions
        convert_urls: false,
        ...themeCfg,
        // 整合七牛上传
        // images_dataimg_filter(img) {
        //   setTimeout(() => {
        //     const $image = $(img);
        //     $image.removeAttr('width');
        //     $image.removeAttr('height');
        //     if ($image[0].height && $image[0].width) {
        //       $image.attr('data-wscntype', 'image');
        //       $image.attr('data-wscnh', $image[0].height);
        //       $image.attr('data-wscnw', $image[0].width);
        //       $image.addClass('wscnph');
        //     }
        //   }, 0);
        //   return img
        // },
        // images_upload_handler(blobInfo, success, failure, progress) {
        //   progress(0);
        //   const token = _this.$store.getters.token;
        //   getToken(token).then(response => {
        //     const url = response.data.qiniu_url;
        //     const formData = new FormData();
        //     formData.append('token', response.data.qiniu_token);
        //     formData.append('key', response.data.qiniu_key);
        //     formData.append('file', blobInfo.blob(), url);
        //     upload(formData).then(() => {
        //       success(url);
        //       progress(100);
        //     })
        //   }).catch(err => {
        //     failure('出现未知问题，刷新页面，或者联系程序员')
        //     console.log(err);
        //   });
        // },
      });
    },
    destroyTinymce() {
      const tinymce = window.tinymce.get(this.tinymceId);
      if (this.fullscreen) {
        tinymce.execCommand("mceFullScreen");
      }

      if (tinymce) {
        tinymce.destroy();
      }
    },
    setContent(value) {
      window.tinymce.get(this.tinymceId).setContent(value);
    },
    getContent() {
      window.tinymce.get(this.tinymceId).getContent();
    },
    imageSuccessCBK(arr) {
      arr.forEach((v) =>
        window.tinymce
          .get(this.tinymceId)
          .insertContent(`<img class="wscnph" src="${v.url}" >`)
      );
    },
    // 切换主题
    changeTheme() {
      // 先销毁
      this.destroyTinymce();
      // 再重新初始化，来进行主题设置
      this.initTinymce();
    },
  },
};
</script>

<style lang="scss" scoped>
.tinymce-container {
  position: relative;
  line-height: normal;
}

.tinymce-container {
  ::v-deep {
    .mce-fullscreen {
      z-index: 10000;
    }
    .tox-tinymce {
      .tox-statusbar {
        .tox-statusbar__text-container {
          .tox-statusbar__branding {
            display: none;
          }
        }
      }
    }
  }
}

.tinymce-textarea {
  visibility: hidden;
  z-index: -1;
}

.editor-custom-btn-container {
  position: absolute;
  right: 4px;
  top: 4px;
  /*z-index: 2005;*/
}

.fullscreen .editor-custom-btn-container {
  z-index: 10000;
  position: fixed;
}

.editor-upload-btn {
  display: inline-block;
}
</style>
