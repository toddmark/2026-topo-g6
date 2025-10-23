<template>
  <div class="container kb-search-detail">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
      </div>
      <section class="main-content">
        <div class="title">{{ label }}</div>
        <div class="content" v-html="originalContent"></div>
        <div class="tags" v-if="tags && tags.length">
          <div class="tags-label">标签：</div>
          <div class="tags-list">
            <span class="tags-item" v-for="tag in tags" :key="tag">{{ tag }}</span>
          </div>
        </div>
      </section>
    </section>
  </div>
</template>

<script src="./kbSearchDetail.js">
</script>

<style lang="scss" scoped>
.kb-search-detail {
  .main-collapse-wrapper {

    .main-content {
      flex: 1;
      overflow: auto;
      padding: 17px 10px;

      .title {
        line-height: 22px;
        font-size: 20px;
        font-weight: 600;
        color: var(--basic-font-color);
        text-align: center;
      }

      .content {
        margin-top: 20px;
        padding: 10px;
        font-size: 14px;
        font-weight: 400;
        color: var(--knowledge-content-color);
        line-height: 22px;
        word-break: break-all;
        ::v-deep {
          li {
            list-style: auto;
          }
        }
        ::v-deep {
          img {
            max-width: 100%;
          }
        }
      }

      .tags {
        margin-top: 10px;
        border-top: 1px solid var(--basic-border-color);
        padding-top: 10px;

        font-size: 14px;
        font-weight: 400;
        color: var(--knowledge-content-color);
        line-height: 22px;

        .tags-label {
          float: left;
          margin-right: 10px;
        }

        .tags-list {
          overflow: hidden;
          word-break: break-all;

          .tags-item {
            margin-left: 10px;

            &:first-child {
              margin-left: 0;
            }
          }
        }
      }
    }
  }
}</style>
