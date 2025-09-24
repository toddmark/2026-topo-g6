import factorJson from "@/app/monitor/moSetting/metrics/factor_1024.json"
import { isTargetUptime } from "@/app/home/dashboard/utils/index";

export default {
  data() {
    return {
    }
  },
  mounted() {
  },
  methods: {
    // 获取格式化后的单位
    __getTargetUnit(value, unit, indicatorName, itemName) {
      let targetUnit = null
      if(unit) {
        const valueUnit = this.__indicatoItemFormatUnit({indicatorName: indicatorName, itemName: itemName, value: value, unit: unit})
        const reg = /([\d.]+)/
        const valueSeg = reg.exec(valueUnit)[1]
        targetUnit = valueUnit.replace(valueSeg, '')
      }
      return targetUnit
    },
      //数据千进制(格式化到某一单位)
    __tFormatTargetUnit({value, unit, targetUnit, defalutValue=0, fixed=2, indicatorName, itemName, showUnit = true}) {
      let divisor = 1000
      if(factorJson[indicatorName] && factorJson[indicatorName].includes(itemName)) {
        divisor = 1024
      }
      if(!targetUnit) {
        return this.__tFormatUnit({value, unit, defalutValue, fixed, divisor})
      }
      if (unit == null || unit == "") {
        value = Number(value)
        if(Number.isNaN(value)) {
          return this.__delNaN(defalutValue, targetUnit)
        }
        return value !== 0? this.__toFixed({ value, fixed }): 0;
      } else {
        let str = "";
        if (value == null) {
          if(showUnit) {
            if (defalutValue == null) {
              str = targetUnit;
            } else {
              str = defalutValue + targetUnit;
            }
          } else {
            if(defalutValue != null) {
              str = defalutValue
            }
          }
        } else if(unit.toLowerCase() == 's') { //秒就不进行转换了
          value = Number(value)
          if(Number.isNaN(value)) {
            return this.__delNaN(defalutValue, unit)
          }
          str = (value !== 0? this.__toFixed({ value, fixed }): 0) + (showUnit? unit: '');
        } else if(unit.toLowerCase() == 'ms') { //ms最多转换为s
          value = Number(value)
          if(Number.isNaN(value)) {
            return this.__delNaN(defalutValue, unit)
          }
          if(targetUnit == 's') {
            value = value / 1000
            str = this.__toFixed({ value, fixed }) + (showUnit? 's': '');
          } else {
            str = (value !== 0? this.__toFixed({ value, fixed }): 0) + (showUnit? unit: '');
          }
        } else if (unit == '1/100秒') { // 1/100秒转成秒
          if (isTargetUptime({ indicatorName, itemName })) {
            return this.__formatDiff(value * 10);
          } else {
            value = Number(value)
            if (Number.isNaN(value)) {
              return this.__delNaN(defalutValue, unit)
            }
            value = parseInt(value / 100)
            str =  value + '秒'
          }
        } else {
          value = Number(value)
          if(Number.isNaN(value)) {
            return this.__delNaN(defalutValue, targetUnit)
          }
          str = this.__tFormatTarget(value, unit, fixed, targetUnit, divisor, showUnit);
        }
        return str;
      }
    },
    //数据千进制(格式化到某一单位)
    __tFormatTarget(value=0, unit, fixed=2, targetUnit, divisor, showUnit) {
      const reg = /([kmgtp]?)(bytes?)/i
      let magnitudeStr = ''
      let unitStr = ''
      let tempUnit = ''
      if(reg.test(unit)) {
        const ret = reg.exec(unit)
        magnitudeStr = ret[1]
        unitStr = ret[2]
        if(unitStr != null) {
          tempUnit = unit.replaceAll(magnitudeStr, magnitudeStr.toLocaleUpperCase()).replaceAll(unitStr, 'B')
        } else {
          tempUnit = unit.replaceAll(magnitudeStr, 'B')
        }
      }
      if ((unit != targetUnit && !reg.test(unit)) || (reg.test(unit) && tempUnit != targetUnit)) {
        let u = "";
        let v = value;
        let s = unit[0];
        if (s == "k") {
          u = "m";
        } else if (s == "K") {
          u = "M";
        } else if (s == "m") {
          u = "g";
        } else if (s == "M") {
          u = "G";
        } else if (s == "g") {
          u = "t";
        } else if (s == "G") {
          u = "T";
        } else if (s == "t") {
          u = "p";
        } else if (s == "T") {
          u = "P";
        } else { // 单位不带数量级前缀
          unit = 'K' + unit
          u = 'K'
        }
        if (u != "") {
          u = u + unit.slice(1);
          v = this.__toFixed({ value: v / divisor, fixed })
          v = Number(v)
          return this.__tFormatTarget(v, u, fixed, targetUnit, divisor, showUnit);
        }
      } else {
        let str = (value !== 0? this.__toFixed({ value, fixed }): 0) + "";
        if (str.endsWith(".00")) {
          str = str.substring(0, str.length);
        }

        if(reg.test(unit)) {
          if(unitStr != null) {
            return str + (showUnit? unit.replaceAll(magnitudeStr, magnitudeStr.toLocaleUpperCase()).replaceAll(unitStr, 'B'): '')
          } else {
            return str + (showUnit? unit.replaceAll(magnitudeStr, 'B'): '')
          }
        } else {
          return str + (showUnit? unit: '');
        }
      }
    },
  },
  beforeDestroy() {
  }
}
