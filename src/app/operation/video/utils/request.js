import healthDevSettingService from "@/api/operation/healthDevSettingService";
import healthRuleService from "@/api/operation/healthRuleService.js";
import { getVideoReportStyle } from "./constant";

export const queryList = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: {
          rows: [
            {
              categoryList: [],
              createdBy: "abcde",
              createdTime: 1715329880000,
              description: "",
              flag: "1",
              videoReportStyle: [],
              id: 1,
              ipList: [],
              label: "test",
              resourceIdList: [],
              resourceType: "all",
              status: "1",
              title: "",
              updatedBy: "abcde",
              updatedTime: 1715329903000,
            },
          ],
          total: 1,
        },
        message: "操作成功.",
        status: 200,
      });
    }, 500);
  }).then((res) => {
    const { status, message } = res;
    const result = { status, message };

    if (status === 200) {
      const { rows, total } = res.data;
      result.rows = rows;
      result.total = total;
    } else {
      result.rows = [];
      result.total = 0;
    }

    return result;
  });
};

export const executeRule = (id) => {
  return new Promise((resolve) => {
    resolve({ status: 200, message: "操作成功." });
  });
};

export const deleteRule = (id) => {
  return new Promise((resolve) => {
    resolve({ status: 200, message: "操作成功." });
  });
};

export const editRule = (data) => {
  return healthRuleService.editRule(data).then((res) => {
    if (res.status === 200) {
      this.$message({
        message: "保存成功",
        type: "success",
      });
      this.getData(this.rule.id).then(() => {
        this.$nextTick(() => {
          this.unsave = false;
        });
      });
    } else {
      this.$errorTip(res.message);
    }
  });
}

export const queryCategoryList = () => {
  return healthDevSettingService.getSettings().then((res) => {
    const { status, message } = res;
    const result = { status, message, categoryList: [] };

    if (status === 200) {
      res.data.forEach((category) => {
        if (category.itemList.some((item) => item.enable)) {
          result.categoryList.push(category.name);
        }
      });
    }

    return result;
  });
};

export const queryDetail = (id) => {
  return healthRuleService.getRule(id).then((res) => {
    const { status, message } = res;
    const result = { status, message, form: res.data };

    if (status === 200) {
      if (
        result.form.videoReportStyle &&
        result.form.videoReportStyle.length
      ) {
        result.form.videoReportStyle.sort((a, b) => a.sort - b.sort);
      } else {
        result.form.videoReportStyle = getVideoReportStyle();
        result.form.videoReportStyle.forEach((item) => (item.enable = false));
      }
    }

    return result;
  });
};
