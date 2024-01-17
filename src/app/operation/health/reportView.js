import healthReportService from '@/api/operation/healthReportService.js'
import * as echarts from 'echarts';
import htmlDocx from "html-docx-js/dist/html-docx";
import {saveAs} from "file-saver";
import html2canvas from 'html2canvas';
import JsPdf from 'jspdf';
import {debounce} from "lodash";
import HiteCol from "@/components/hite/col/main.vue";

export default {
  name: 'healthReportView',
  components: {HiteCol},
  computed: {},
  data() {
    return {
      loading: false,
      report: {},
      scoreChart: null,
      scoreChartOption: null,
      reportComputed: {
        chartIndicator: [],
        chartValue: [],
        issueCount: 0
      }
    }
  },
  watch: {
    "report.label": {
      handler: debounce(function (val) {
        const {path} = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.getData(this.$route.params.id)
  },
  methods: {
    getData(id) {
      healthReportService.getReport(id).then(res => {
        if (res.status === 200) {
          this.report = {...this.report, ...res.data};
          this.report.score = Math.ceil(this.report.score);
          this.updateChart();
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    initChart() {
      if (this.scoreChart) {
        this.updateChart();
        return;
      }
      this.scoreChart = echarts.init(this.$refs.reportScoreChart, 'hiteTheme')
      const series = [{
        type: 'radar',
        itemStyle: {
          color: '#FFFFFF',
          borderColor: '#1DBBFF',
          borderWidth: 1
        },
        lineStyle: {
          color: '#1DBBFF'
        },
        areaStyle: {
          shadowColor: '#1DBBFF',
          shadowBlur: 10,
          opacity: 0.1
        },
        label: {
          show: true,
          position: 'top'
        },
        data: [{
          value: this.reportComputed.chartValue
        }]
      }];
      this.scoreChartOption = {
        radar: {
          indicator: this.reportComputed.chartIndicator
        },
        series: series
      };
      this.scoreChart.setOption(this.scoreChartOption, true);
    },
    updateChart() {
      this.initReportComputed();
      if (this.scoreChart) {
        this.scoreChart.setOption({
          series: [{
            type: 'radar',
            data: [{
              value: this.reportComputed.chartValue
            }]
          }]
        });
      } else {
        this.initChart();
      }
    },
    initReportComputed() {
      //雷达图上顺序为从顶点逆时针一圈，但中国习惯按顺时针排列，所以换下顺序
      let options = this.$store.getters.dictionaryInfo['health_category'].options.slice().reverse();
      let last = options.pop();
      options.unshift(last);
      let chartIndicator = options.map((option) => {
        return {
          name: option.label,
          min: 0,
          max: 100
        };
      });
      this.reportComputed.issueCount = 0;
      let chartValue = options.map((option) => {
        if (this.report.categoryList) {
          let category = this.report.categoryList.find(category => category.name === option.value);
          if (category) {
            if (category.itemList && category.itemList.length > 0) {
              category.itemList = category.itemList.filter(item => item.ipList && item.ipList.length > 0);
              this.reportComputed.issueCount += category.itemList.length;
            }
            category.description = option.description;
            category.label = option.label;
            if (category.itemList && category.itemList.length) {
              category.itemList.forEach(item => {
                let itemOption = this.$store.getters.dictionaryInfo['health_category_item'].options.find(i => i.value === item.name)
                if (itemOption) {
                  item.label = itemOption.label;
                }
              });
            }
            if (category.weight > 0) {
              return Math.ceil(category.score * 100 / category.weight);
            } else {
              return null;
            }
          }
        }
        return 100;
      });

      //要求将null值放到一起
      let emptyIndicator = [];
      for (let i = 0; i < 6; i++) {
        if (chartValue[i] !== null) {
          this.reportComputed.chartIndicator.push(chartIndicator[i]);
          this.reportComputed.chartValue.push(chartValue[i]);
        } else {
          emptyIndicator.push(chartIndicator[i]);
        }
      }
      emptyIndicator.forEach(indicator => {
        this.reportComputed.chartIndicator.splice(1,0,indicator);
        this.reportComputed.chartValue.splice(1,0,null);
      });
    },
    goBack() {
      this.$toPage({
        name: 'healthReports'
      }, true)
    },
    exportPdf() {
      this.loading = true;
      setTimeout(() => {
        const filename = this.report.title + ".pdf";
        html2canvas(this.$refs.healthViewReportContent, {scale: 1.5}).then((canvas) => {
          // 创建PDF文档
          const pdf = new JsPdf({
            orientation: 'p',  // 页面方向，可以是 'portrait' 或 'landscape'
            unit: 'px',  // 尺寸单位，可以是 'mm', 'cm', 'in', 或 'px'
            format: 'a4'  // 页面格式，这里设置为A4
          });
          const targetWidth = pdf.internal.pageSize.getWidth(); // 获取 PDF 的宽度
          const originalWidth = canvas.width;
          const originalHeight = canvas.height;
          // 将canvas转换为图片并添加到PDF中
          pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, targetWidth, originalHeight * targetWidth / originalWidth);
          // 保存PDF文档
          pdf.save(filename)
          this.loading = false;
        });
      }, 100);
    },
    exportWord() {
      this.loading = true;
      setTimeout(() => {
        const filename = this.report.title + ".docx";
        // 获取要导出的内容的 HTML
        const htmlContent = this.$refs.healthViewReportContent.outerHTML;
        // 将 HTML 转换为 Word 文档的 ArrayBuffer
        const blob = htmlDocx.asBlob(htmlContent);
        saveAs(blob, filename);
        this.loading = false;
      }, 100);
    },
    scoreColor() {
      if (this.report.score >= 90) {
        return "high-score";
      } else if (this.report.score <= 70) {
        return "low-score";
      } else {
        return "middle-score";
      }
    }
  }
}
