import healthReportService from '@/api/operation/healthReportService.js'
import * as echarts from 'echarts';
import htmlDocx from "html-docx-js/dist/html-docx";
import {saveAs} from "file-saver";
import html2canvas from 'html2canvas';
import JsPdf from 'jspdf';
import {debounce} from "lodash";
import HiteCol from "@/components/hite/col/main.vue";
import HealthRuleBase from "@/app/operation/health/ruleBase";
import imgSetting from '@/app/components/imgSetting'
import watermark from '@/app/components/watermark'

export default {
  name: 'healthReportView',
  components: {HiteCol, imgSetting, watermark},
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
          if (this.report.healthReportStyle && this.report.healthReportStyle.length) {
            this.report.healthReportStyle.sort((a, b) => a.sort - b.sort);
          } else {
            this.report.healthReportStyle = JSON.parse(JSON.stringify(HealthRuleBase.reportStyles));
            this.report.healthReportStyle.forEach(item => item.enable = false);
          }
          this.report.score = Math.ceil(this.report.score);
          this.updateChart();
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    initChart(element) {
      this.scoreChart = echarts.init(element, 'hiteTheme')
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
          color: '#26262699'
        },
        silent: true,
        labelLayout: function (params) {
          //获取图片中心点坐标
          let dot = [element.offsetWidth / 2, element.offsetHeight / 2];
          //获取数据点的中心坐标
          let p = [params.rect.x + params.rect.width / 2, params.rect.y + params.rect.height / 2];
          //将数据点的中心坐标向图片中心点推近20px
          let diff = 20;
          let width = Math.abs(dot[0] - p[0]);
          let height = Math.abs(dot[1] - p[1]);
          let hypot = Math.sqrt(width * width + height * height);
          let multi = diff / hypot;
          if (p[0] > dot[0]) { //数据点在中心右侧
            p[0] = p[0] - width * multi;
          } else if (p[0] < dot[0]) { //数据点在中心左侧
            p[0] = p[0] + width * multi;
          }
          if (p[1] > dot[1]) { //数据点在中心上侧
            p[1] = p[1] - height * multi;
          } else if (p[1] < dot[1]) { //数据点在中心下侧
            p[1] = p[1] + height * multi;
          }
          //返回坐标
          return {
            x: p[0],
            y: p[1],
            verticalAlign: 'middle',
            align: 'center'
          }
        },
        data: [{
          value: this.reportComputed.chartValue
        }]
      }];
      this.scoreChartOption = {
        radar: {
          shape: 'circle',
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
        this.initChart(this.$refs.reportScoreChart);
      }
    },
    initReportComputed() {
      //雷达图上顺序为从顶点逆时针一圈，但中国习惯按顺时针排列，所以换下顺序
      let categories = this.$store.getters.dictionaryInfo['health_category'].options.slice().reverse();
      let last = categories.pop();
      categories.unshift(last);

      //计算雷达图上各个category的值，同时统计问题数、指标排序、添加label等
      let items = this.$store.getters.dictionaryInfo['health_category_item'].options;
      this.reportComputed.issueCount = 0;
      let chartValues = categories.map((category) => {
        //报告中无此category，则视为满分
        if (!this.report.categoryList) {
          return 100;
        }
        let reportCategory = this.report.categoryList.find(reportCategory => reportCategory.name === category.value);
        if (!reportCategory) {
          return 100;
        }

        //从数据字典中取category的label和description
        reportCategory.description = category.description;
        reportCategory.label = category.label;

        //权重为0的category，分数为null（图上不画点），同时忽略其下的所有指标问题
        if (reportCategory.weight <= 0) {
          reportCategory.itemList = [];
          return null;
        }

        if (reportCategory.itemList && reportCategory.itemList.length > 0) {
          //筛除无问题的指标（方便遍历显示）
          reportCategory.itemList = reportCategory.itemList.filter(item => item.ipList && item.ipList.length > 0);
          //对指标按照数据字典顺序排序
          reportCategory.itemList.sort((a, b) => {
            let itemA = items.find(item => item.value === a.name);
            let itemB = items.find(item => item.value === b.name);
            return (itemA ? itemA.id : 0) - (itemB ? itemB.id : 0);
          });
          //从数据字典中取指标的label
          reportCategory.itemList.forEach(item => {
            let itemOption = this.$store.getters.dictionaryInfo['health_category_item'].options.find(i => i.value === item.name)
            if (itemOption) {
              item.label = itemOption.label;
            }
          });
          //统计问题数
          this.reportComputed.issueCount += reportCategory.itemList.length;
        }
        //计算category的分值(按权重还原到百分制，如权重20%满分为20分，但显示时要还原为100分)
        return Math.ceil(reportCategory.score * 100 / reportCategory.weight);
      });

      //要求雷达图上为null值的category放到一起
      let chartIndicators = categories.map((category) => {
        return {
          name: category.label,
          min: 0,
          max: 100,
          color: '#262626'
        };
      });
      let emptyIndicator = [];
      for (let i = 0; i < 6; i++) {
        if (chartValues[i] !== null) {
          this.reportComputed.chartIndicator.push(chartIndicators[i]);
          this.reportComputed.chartValue.push(chartValues[i]);
        } else {
          emptyIndicator.push(chartIndicators[i]);
        }
      }
      emptyIndicator.forEach(indicator => {
        this.reportComputed.chartIndicator.splice(1, 0, indicator);
        this.reportComputed.chartValue.splice(1, 0, null);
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
    exportPdf2() {
      this.loading = true;
      setTimeout(() => {
        let iframe = document.getElementById("print-iframe");
        if (!iframe) {
          iframe = document.createElement('IFRAME');
          iframe.setAttribute("id", "print-iframe");
          iframe.setAttribute("style", "position:absolute;width:0px;height:0px;left:-2000px;top:-5000px");
          document.body.appendChild(iframe);
          let doc = iframe.contentWindow.document;
          let el = this.$refs.healthViewReportContent;
          doc.write(el.outerHTML);
          doc.close();
          iframe.contentWindow.focus();
          let chart = doc.getElementsByClassName("report-score-chart")[0];
          chart.innerHTML = '';
          chart.removeAttribute('_echarts_instance_');
          chart.id = "print_chart_" + Math.random();
          this.initChart(chart)
        }
        setTimeout(() => {
          iframe.contentWindow.print();
          if (navigator.userAgent.indexOf("MSIE") > 0) {
            document.body.removeChild(iframe);
          }
          this.loading = false;
        }, 1000);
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
      if (this.report.score >= 80) {
        return "color: #52BC47;";
      } else if (this.report.score < 60) {
        return "color: #FC3C3C;";
      } else {
        return "color: #bba22a;";
      }
    }
  }
}
