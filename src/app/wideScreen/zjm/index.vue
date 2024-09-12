<template>
  <div class="container">
    <!-- -->
    <div class="header">
      <h1 class="title">{{ boardInfo.title }}</h1>
      <span class="set" @click="openSet">set</span>
    </div>
    <div class="main-content">
      <div class="left">
        <div class="title">常态化运行指标评分表</div>
        <div class="table">
          <div class="header">
            <span class="number">序号</span>
            <span class="label">考核项</span>
            <span class="fullScore">分值</span>
            <span class="score">得分</span>
          </div>
          <div class="list">
            <el-tooltip
              v-for="(item, index) in boardInfo.indicators"
              class="item"
              effect="dark"
              :content="`【${item.label}】 ${item.tip}`"
              placement="bottom"
              popper-class="zjm-label-tip"
            >
              <div class="list-item" :class="index % 2 ? 'even' : 'odd'">
                <span class="number">{{ index + 1 }}</span>
                <span class="label">{{ item.label }}</span>
                <span class="fullScore">{{ item.fullScore }}</span>
                <span class="score">{{ item.score }}</span>
              </div>
            </el-tooltip>
          </div>
        </div>
      </div>
      <div class="center">
        <div class="title">考核周期: 2024年8月15日-2024年9月15日</div>
        <section class="center-text">
          <p class="p1">
            {{ boardInfo.score }}/<span class="small">{{
              boardInfo.fullScore
            }}</span>
          </p>
          <p>考核得分</p>
        </section>
      </div>
      <div class="right">
        <div class="card">
          <div class="img">
            <img />
          </div>
          <div class="info"></div>
        </div>
      </div>
    </div>
    <ConfigDialogVue ref="config" />
  </div>
</template>

<script>
import ConfigDialogVue from "./ConfigDialog.vue";
import { getBoard } from "@/api/customized/zjm";

export default {
  name: "zjmWideScreen",
  components: {
    ConfigDialogVue,
  },
  data() {
    return {
      boardInfo: {},
    };
  },

  mounted() {
    getBoard().then((res) => {
      if (res.status === 200) {
        this.boardInfo = res.data;
      }
    });
  },

  methods: {
    openSet() {
      this.$refs.config.visible = true;
    },
  },
};
</script>

<style lang="scss" scoped>
.container {
  color: #fff;
  background-color: #060712;
  .header {
    position: relative;
    padding-top: 40px;
    .title {
      font-size: 36px;
      text-align: center;
      margin: 0;
      background-image: linear-gradient(
        to bottom,
        #ffffff,
        #befbff
      ); // 背景线性渐变
      color: #ffffff; // 兜底颜色，防止文字裁剪不生效
      background-clip: text;
      -webkit-background-clip: text; // 背景被裁减为文字的前景色
      -webkit-text-fill-color: transparent; // 文字填充为透明，优先级比color高。
    }
    .set {
      position: absolute;
      top: 0;
      right: 0;
      cursor: pointer;
    }
  }
  .main-content {
    padding: 50px;
    display: flex;
    justify-content: space-between;
    .left {
      padding-top: 30px;
      width: 490px;
      .title {
        font-size: 22px;
      }
      .table {
        span {
          display: inline-block;
        }
        .number {
          width: 50px;
          text-align: center;
        }
        .label {
          width: 250px;
        }
        .fullScore {
          width: 60px;
          text-align: center;
        }
        .score {
          width: 60px;
          text-align: center;
        }
        .header {
          margin-bottom: 15px;
        }
        .list {
          &-item {
            height: 48px;
            line-height: 48px;
            &.even {
              background: linear-gradient(
                90deg,
                rgba(11, 20, 47, 0.8) 0%,
                rgba(11, 20, 47, 0.3) 100%
              );
            }
            &.odd {
              background: linear-gradient(
                90deg,
                rgba(64, 131, 210, 0.3) 0%,
                rgba(28, 187, 255, 0) 100%
              );
            }
          }
        }
      }
    }
    .center {
      .title {
        font-size: 20px;
      }
      .center-text {
        margin-top: 150px;
        font-size: 40px;
        text-align: center;
        .p1 {
          margin-bottom: 20px;
        }
      }
      .small {
        font-size: 30px;
      }
    }
    .right {
      width: 490px;
    }
  }
}
</style>

<style lang="scss">
.zjm-label-tip {
  width: 300px;
}
</style>
