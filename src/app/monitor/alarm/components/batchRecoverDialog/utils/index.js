export const getReqData = (args = {}) => {
  const { form, currTreeType, delayTimeOptions } = args;
  const reqData = JSON.parse(JSON.stringify(form));

  if (currTreeType === "storm") {
    Reflect.deleteProperty(reqData, "delayTime");
  } else {
    reqData.delayTime = reqData.delayTime <= 0 ? null : reqData.delayTime;
  }

  // 如果恢复后删除，那么确认信息为空，因为都已经删除了，确认信息没有用了
  if (reqData.deleted) {
    reqData.confirmData.confirmInfo = "";
  } else {
    const delayLabel = delayTimeOptions.find(
      (item) => item.value === form.delayTime
    ).label;

    // 如果延迟时间是0，修改前缀
    if (reqData.delayTime === 0) {
      reqData.confirmData.confirmInfo += "[再次告警：" + delayLabel + "]";
    } else {
      reqData.confirmData.confirmInfo += "[告警延迟" + delayLabel + "]";
    }
  }

  return reqData;
};
