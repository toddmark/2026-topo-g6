import {ssoRequest} from '@/api/restful-api'

const queryBackupList = (params) => {
  return ssoRequest({
    url: '/api/v1/database/backup/record/page',
    method: 'post',
    data: params
  })
}
const deleteBackup = (idList) => {
  return ssoRequest({
    url: '/api/v1/database/backup/record',
    method: 'delete',
    data: idList
  })
}

const getBackupSettings = () => {
  return ssoRequest({
    url: '/api/v1/database/backup/settings',
    method: 'get',
  })
}

const editBackupSettings = (params) => {
  return ssoRequest({
    url: '/api/v1/database/backup/settings',
    method: 'put',
    data: params
  })
}

const restoreBackup = (id) => {
  return ssoRequest({
    url: '/api/v1/database/backup/record/' + id + '/restore',
    method: 'post'
  })
}

const manualBackup = () => {
  return ssoRequest({
    url: '/api/v1/database/backup/action/backup',
    method: 'post'
  })
}

//解析导入文件
const importFileAnalysis = (params) => {
  return ssoRequest({
    url: `/api/v1/monitor/data/backup/import/analysis`,
    data: params,
    method: "post",
  });
};

// 导入,返回字符串uuid，拼接topic：data_backup_import_${uuid}
const importBackup = (params, clearData = false, itemList = []) => {
  return ssoRequest({
    url: `/api/v1/monitor/data/backup/import?clearData=${clearData}&itemList=${itemList}`,
    data: params,
    method: "post",
  });
};

//获取备份选项列表
const getBackupItems = () => {
  return ssoRequest({
    url: `/api/v1/monitor/data/backup/items`,
    method: "get",
  });
};

//获取最近一次备份信息,topic:data_backup
const getLastBackupItem = () => {
  return ssoRequest({
    url: `/api/v1/monitor/data/backup/last`,
    method: "get",
  });
};

//开始备份,topic:data_backup
const backupStart = (params) => {
  return ssoRequest({
    url: `/api/v1/monitor/data/backup/start`,
    data: params,
    method: "post",
  });
};

export default {
  queryBackupList,
  deleteBackup,
  getBackupSettings,
  editBackupSettings,
  restoreBackup,
  manualBackup,
  importFileAnalysis,
  importBackup,
  getBackupItems,
  getLastBackupItem,
  backupStart,
}
