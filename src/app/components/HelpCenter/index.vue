
<template>
  <div class="help-center">
    <hite-form class="help-center-form" ref="form" :model="form" label-width="0" @submit.native.prevent>
      <hite-row :span="24">
        <hite-col :span="24">
          <hite-form-item prop="word" key="word">
            <el-input class="word" v-model="form.word" maxlength="20" placeholder="关键词搜索" @keyup.enter.native="search">
              <div class="search-wrapper" slot="suffix" @click="search">
                <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);"
                  :style="$$theme == 'dark' ? 'color: #FFFFFF' : 'color: #8C8C8C'">&#xe683;</i>
              </div>
            </el-input>
          </hite-form-item>
        </hite-col>
      </hite-row>
    </hite-form>
    <el-tabs v-model="category" v-loading="ifLoading">
      <el-tab-pane :name="USER_MANUAL" :key="USER_MANUAL">
        <span class="label__customize" slot="label">使用手册</span>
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
    </el-tabs>
  </div>
</template>
<script>
import { getArray } from "@/utils/index";
import kbKnowledgeService from "@/api/kb/kbKnowledge/kbKnowledgeService";
import ManualCard from "./ManualCard/index.vue";
import { USER_MANUAL, NETWORK_MANAGEMENT_KNOWLEDGE } from "./constant";
import { formatList } from "./util";

export default {
  components: {
    ManualCard,
  },
  props: {
    ifShowLoading: {
      type: Boolean,
      default: true,
    }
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
      manualList: [],
      systemKnowledgeList: [],
    }
  },
  computed: {
    ifLoading() {
      return this.ifShowLoading && this.loading;
    },
  },
  methods: {
    async search() {
      if (this.loading) return;


      const reqManualList = this.searchKnowledge({ category: USER_MANUAL });
      const reqSystemKnowledgeList = this.searchKnowledge({ category: NETWORK_MANAGEMENT_KNOWLEDGE });
      const requestList = [ reqManualList, reqSystemKnowledgeList ];

      this.loading = true;
      
      try {
        await Promise.allSettled(requestList)
      } catch (err) {
        console.err(err);
      }

      this.loading = false;
    },
    searchKnowledge({ category }) {
      const { word } = this.form;

      // request...
      const reqData = {
        categoryList: [ category ],
        tagList: [],
        word,
        size: 5,
      };

      return kbKnowledgeService.searchKnowledge(reqData)
        .then((res) => {
          const { status } = res;

          if (status === 200) {
            const formatted = formatList({ list: res.data, word, category });

            // 使用手册
            if (category === USER_MANUAL) {
              this.manualList = formatted;
            } else if (category === NETWORK_MANAGEMENT_KNOWLEDGE) {
              this.systemKnowledgeList = formatted;
            }
          }
        });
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
  }

  .search-wrapper {
    cursor: pointer;
    height: 100%;
    padding: 0 4px 0 8px;
    margin-right: -4px;

    .iconfont {
      font-size: 16px;
    }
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
    padding-bottom: 60px;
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
    }
  }
}
</style>
