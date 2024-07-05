
<template>
  <div class="help-center">
    <hite-form class="help-center-form" ref="form" :model="form" label-width="0" @submit.native.prevent>
      <hite-row :span="24">
        <hite-col :span="24">
          <hite-form-item prop="word" key="word">
            <hite-input ref="wordInput" class="word" v-model="form.word" placeholder="关键字查询" @keyup.enter.native="search">
              <div class="search-wrapper" slot="suffix" @click="search">
                <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);"
                  :style="$$theme == 'dark' ? 'color: #FFFFFF' : 'color: #8C8C8C'">&#xe683;</i>
              </div>
            </hite-input>
          </hite-form-item>
        </hite-col>
      </hite-row>
    </hite-form>
    <el-tabs v-model="category" v-loading="ifLoading" @tab-click="handleTabClick">
      <el-tab-pane :name="USER_MANUAL" :key="USER_MANUAL">
        <span class="label__customize" slot="label">技术集锦</span>
        <div class="help-center-content">
          <template v-if="manualList.length">
            <div class="cards">
              <div class="card" v-for="item in manualList" :key="item.title">
                <ManualCard :data="item" v-on="$listeners" />
              </div>
            </div>
          </template>
          <template v-else>
            <div class="empty"></div>
          </template>
        </div>
      </el-tab-pane>
      <el-tab-pane :name="NETWORK_MANAGEMENT_KNOWLEDGE" :key="NETWORK_MANAGEMENT_KNOWLEDGE">
        <span class="label__customize" slot="label">网管知识</span>
        <div class="help-center-content">
          <template v-if="systemKnowledgeList.length">
            <div class="cards">
              <div class="card" v-for="item in systemKnowledgeList" :key="item.title">
                <ManualCard :data="item" v-on="$listeners" />
              </div>
            </div>
          </template>
          <template v-else>
            <div class="empty"></div>
          </template>
        </div>
      </el-tab-pane>
      <el-tab-pane :name="DISPOSAL_PLAN" :key="DISPOSAL_PLAN">
        <span class="label__customize" slot="label">处置方案</span>
        <div class="help-center-content">
          <template v-if="disposalPlanList.length">
            <div class="cards">
              <div class="card" v-for="item in disposalPlanList" :key="item.title">
                <ManualCard :data="item" v-on="$listeners" />
              </div>
            </div>
          </template>
          <template v-else>
            <div class="empty"></div>
          </template>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import { debounce } from "lodash";
import { getString } from "@/utils/index";
import kbKnowledgeService from "@/api/kb/kbKnowledge/kbKnowledgeService";
import ManualCard from "./ManualCard/index.vue";
import { USER_MANUAL, NETWORK_MANAGEMENT_KNOWLEDGE, DISPOSAL_PLAN } from "./constant";
import { formatList } from "./util";

export default {
  components: {
    ManualCard,
  },
  props: {
    ifShowLoading: {
      type: Boolean,
      default: true,
    },
    keyword: {
      type: String,
      value: "",
    },
  },
  data() {
    return {
      loading: false,
      form: {
        word: "",
      },
      category: USER_MANUAL,
      USER_MANUAL,
      NETWORK_MANAGEMENT_KNOWLEDGE,
      DISPOSAL_PLAN,
      manualList: [],
      systemKnowledgeList: [],
      disposalPlanList: [],
    }
  },
  computed: {
    ifLoading() {
      return this.ifShowLoading && this.loading;
    },
  },
  watch: {
    keyword: {
      handler(newValue) {
        this.form.word = getString(newValue);
      },
      immediate: true,
    }
  },
  mounted() {
    this.$refs.wordInput.focus();
  },
  activated() {
    this.$refs.wordInput.focus();
  },
  methods: {
    search: debounce(async function () {
      this.searchKnowledge({ category: this.category });
    }, 500),
    searchKnowledge({ category }) {
      const word = getString(this.form.word).trim();
      const category2ListKey = {
        [USER_MANUAL]: "manualList",
        [NETWORK_MANAGEMENT_KNOWLEDGE]: "systemKnowledgeList",
        [DISPOSAL_PLAN]: "disposalPlanList",
      };
      const listKey = category2ListKey[category];

      // word长度判断，大于1才请求
      if (word.length <= 1) {
        this[listKey] = [];
        return;
      }

      // request...
      const reqData = {
        categoryList: [category],
        tagList: [],
        word,
        size: 5,
      };

      return kbKnowledgeService.searchKnowledge(reqData)
        .then((res) => {
          const { status } = res;

          if (status === 200) {
            const formatted = formatList({ list: res.data, word, category });

            this[listKey] = formatted;
          }
        });
    },
    handleTabClick() {
      this.searchKnowledge({ category: this.category });
    },
  },
}

</script>
<style lang="scss" scoped>
.help-center {

  .help-center-form {
    margin-left: 24px;
    margin-right: 36px;
  }

  .word {
    width: 400px;
    margin-top: 5px;
    cursor: pointer;
  }


  .help-center-content {
    padding: 0 32px 0 24px;
    border-top: 12px solid transparent;
    border-bottom: 12px solid transparent;
    max-height: 500px;
    overflow-y: auto;
  }

  .cards {
    padding-bottom: 8px;

    .card {
      margin-top: 16px;
      padding-top: 8px;
      border-top: 1px solid var(--help-center-dialog-card-border-color);

      &:first-child {
        padding-top: 0;
        margin-top: 0;
        border-top: none;
      }
    }
  }

  .empty {
    padding-bottom: 36px;
  }

  ::v-deep {
    .el-tabs.el-tabs--top {
      margin-top: 5px;

      .el-tabs__header {
        margin: 0 32px 0 24px;

        .el-tabs__item {
          height: 36px;
          line-height: 36px;
          padding: 0;

          .label__customize {
            display: inline-block;
            padding: 0 14px;
          }
        }
      }
    }

    .el-input .el-input__inner {
      line-height: 32px;
      padding-right: 20px;
    }
  }
}
</style>
