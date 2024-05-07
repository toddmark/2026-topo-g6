export function ensureLineLeftPosition(fishboneData) {
  const fishboneLen = fishboneData.length
  for (let i = 0; i < fishboneLen; i++) {
    const item = fishboneData[i]
    if (fishboneLen == 1) {
      item.left = 542 - 60
    } else if (fishboneLen == 2) {
      if (i == 0) {
        item.left = 640 - 60
      } else if (i == 1) {
        item.left = 444 - 60
      }
    } else if (fishboneLen == 3) {
      if (i == 0) {
        item.left = 798 - 60
      } else if (i == 1) {
        item.left = 602 - 60
      } else if (i == 2) {
        item.left = 406 - 60
      }
    } else if (fishboneLen == 4) {
      if (i == 0) {
        item.left = 836 - 60
      } else if (i == 1) {
        item.left = 640 - 60
      } else if (i == 2) {
        item.left = 444 - 60
      } else if (i == 3) {
        item.left = 248 - 60
      }
    } else if (fishboneLen == 5) {
      if (i == 0) {
        item.left = 1029 - 60
      } else if (i == 1) {
        item.left = 820 - 60
      } else if (i == 2) {
        item.left = 612 - 60
      } else if (i == 3) {
        item.left = 405 - 60
      } else if (i == 4) {
        item.left = 197 - 60
      }
    } else if (fishboneLen == 6) {
      if (i == 0) {
        item.left = 1028 - 60
      } else if (i == 1) {
        item.left = 857 - 60
      } else if (i == 2) {
        item.left = 685 - 60
      } else if (i == 3) {
        item.left = 515 - 60
      } else if (i == 4) {
        item.left = 343 - 60
      } else if (i == 5) {
        item.left = 172 - 60
      }
    } else if (fishboneLen == 7) {
      if (i == 0) {
        item.left = 1031 - 60
      } else if (i == 1) {
        item.left = 887 - 60
      } else if (i == 2) {
        item.left = 745 - 60
      } else if (i == 3) {
        item.left = 601 - 60
      } else if (i == 4) {
        item.left = 459 - 60
      } else if (i == 5) {
        item.left = 316 - 60
      } else if (i == 6) {
        item.left = 172 - 60
      }
    } else if (fishboneLen == 8) {
      if (i == 0) {
        item.left = 1032 - 60
      } else if (i == 1) {
        item.left = 908 - 60
      } else if (i == 2) {
        item.left = 792 - 60
      } else if (i == 3) {
        item.left = 664 - 60
      } else if (i == 4) {
        item.left = 541 - 60
      } else if (i == 5) {
        item.left = 416 - 60
      } else if (i == 6) {
        item.left = 296 - 60
      } else if (i == 7) {
        item.left = 170 - 60
      }
    }
  }
}

export function initFishboneData(fishboneData, form) {
  let showMore = false
  let showEllipsis = false
  fishboneData.splice(0, fishboneData.length)
  if (form.historyAlarmList && form.historyAlarmList.length > 0) {
    //如果查询到的历史告警条数超过8条，显示更多按钮(无论当前告警在不在里面，因为如果不在则说明实际历史告警条数比查询到的更多)
    if (form.historyAlarmList.length > 8) {
      showMore = true;
    }
    const index = form.historyAlarmList.findIndex(h => h.id == form.id)
    if (index < 0 || index > 7) { // 当前告警不在最新8条告警中时，需要显示为：当前告警(鱼尾) ... 最新7条告警(鱼头)
      showEllipsis = true
      for (let i = 0; i < 7; i++) {
        const item = form.historyAlarmList[i]
        fishboneData.push({
          id: item.id,
          isCurrent: false,
          alarmTime: item.alarmTime,
          alarmStatus: item.alarmStatus,
          left: 0
        })
      }
      fishboneData.push({
        id: form.id,
        isCurrent: true,
        alarmTime: form.alarmTime,
        alarmStatus: form.alarmStatus,
        left: 0
      })
    } else { // 当前告警在最新8条告警中时，仅需要显示最新8条告警
      showEllipsis = false
      let len = Math.min(form.historyAlarmList.length, 8)
      for (let i = 0; i < len; i++) {
        const item = form.historyAlarmList[i]
        fishboneData.push({
          id: item.id,
          isCurrent: i === index,
          alarmTime: item.alarmTime,
          alarmStatus: item.alarmStatus,
          left: 0
        })
      }
    }
  } else {
    showMore = false
    showEllipsis = false
    fishboneData.push({
      id: form.id,
      isCurrent: true,
      alarmTime: form.alarmTime,
      alarmStatus: form.alarmStatus,
      left: 0
    })
  }
  return {
    showMore,
    showEllipsis
  }
}
