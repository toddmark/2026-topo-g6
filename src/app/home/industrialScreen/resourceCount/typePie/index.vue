<template>
  <div class="data-container">
    <div class="data-chart" ref="dataChart"></div>
    <div class="data-total-container">
      <hite-lottie :options="imageJson" class="data-total-image" />
      <span class="data-total">{{total}}</span>
      <span class="data-total-label">总数</span>
    </div>
    <div class="data-list">
      <div class="data-list-item" v-for="(item,index) in countData" :key="item.name" :style="{'background-color': index%2===0?'rgba(172, 223, 245, 0.1)':'rgba(172, 223, 245, 0)'}">
        <div class="data-list-item-icon" :style="{'background-color': item.color2}"></div>
        <span class="data-list-item-label">{{item.label}}</span>
        <span class="data-list-item-count">{{item.count}}</span>
        <span class="data-list-item-working">在线{{item.workingState}}&nbsp;({{item.workingPercent}}%)</span>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>

  .data-container{
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: row;

    .data-chart{
      display: flex;
      margin: 45px 0 0 20px;
      width: 165px;
      height: 165px;
    }

    .data-total-container{
      position: absolute;
      left:50px;
      top:110px;
      display: flex;
      flex-direction: column;
      width: 108px;
      height: 108px;

      .data-total-image{
        position: absolute;
        width: 108px;
        height: 108px;
      }

      .data-total{
        width: 44px;
        height: 32px;
        overflow-wrap: break-word;
        color: rgba(255, 255, 255, 1);
        font-size: 24px;
        font-weight: normal;
        text-align: center;
        white-space: nowrap;
        line-height: 32px;
        margin: 29px 0 0 32px;
      }
      .data-total-label{
        width: 28px;
        height: 22px;
        overflow-wrap: break-word;
        color: rgba(255, 255, 255, 1);
        font-size: 14px;
        font-weight: normal;
        text-align: center;
        white-space: nowrap;
        line-height: 22px;
        margin: 0 0 25px 40px;
      }
    }

    .data-list{
      margin: 65px 0 0 20px;
      width: 232px;
      height: 128px;
      display: flex;
      flex-direction: column;

      .data-list-item{
        width: 100%;
        height: 32px;
        display: flex;
        flex-direction: row;
        padding: 5px 5px 5px 10px;

        .data-list-item-icon{
          border-radius: 50%;
          width: 8px;
          height: 8px;
          margin-top: 7px;
        }
        .data-list-item-label{
          width: 56px;
          height: 22px;
          overflow-wrap: break-word;
          color: rgba(255, 255, 255, 1);
          font-size: 14px;
          font-weight: normal;
          text-align: left;
          white-space: nowrap;
          line-height: 22px;
          margin-left: 8px;
        }
        .data-list-item-count{
          width: 23px;
          height: 22px;
          overflow-wrap: break-word;
          color: rgba(255, 255, 255, 1);
          font-size: 14px;
          font-weight: normal;
          text-align: left;
          white-space: nowrap;
          line-height: 22px;
          margin-left: 12px;
        }
        .data-list-item-working{
          width: 90px;
          height: 22px;
          overflow-wrap: break-word;
          color: rgba(255, 255, 255, 1);
          font-size: 14px;
          font-weight: normal;
          text-align: left;
          white-space: nowrap;
          line-height: 22px;
          margin-left: 14px;
        }
      }
    }
  }

</style>
