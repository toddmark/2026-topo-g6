import {ssoRequest} from '@/api/restful-api'
import server from "@/api/server.js";
import { getToken } from "@/utils/auth";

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

const manualBackup = (params) => {
  return ssoRequest({
    url: '/api/v1/database/backup/action/backup',
    method: 'post',
    data: params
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
//下载备份文件
const downloadBackupFile = (id) => {
  return new Promise((resolve, reject) => {
    const href =
      server.getServer().ops + "/api/v1/monitor/data/backup/download/" + id;
    let xhr = new XMLHttpRequest();
    xhr.open("GET", href, true);
    xhr.setRequestHeader("token", getToken());
    xhr.responseType = "blob";
    xhr.onload = function (e) {
      if (this.status == 200) {
        let fileName = null;
        let contentDisposition = xhr.getResponseHeader("Content-disposition");
        if (contentDisposition) {
          fileName = window.decodeURI(
            contentDisposition.split("=")[1],
            "UTF-8"
          );
          if (fileName.indexOf(";") >= 0)
            fileName = fileName.substring(0, fileName.indexOf(";"));
        }
        let blob = this.response;
        let a = document.createElement("a");
        //创键临时url对象
        let url = URL.createObjectURL(blob);
        a.href = url;
        a.target = "_blank";
        fileName && (a.download = fileName);
        a.click();
        //释放之前创建的URL对象
        window.URL.revokeObjectURL(url);
        resolve();
      }
    };
    //发送请求
    xhr.send();
  });
};

//下载备份文件
const download = (id) => {
  const href = window.location.origin + server.getServer().ops + "/api/v1/database/backup/export/" + id;
  console.info(href)
  const a = document.createElement("a");
  a.href = href;
  a.target = "_blank"; // 新窗口打开，避免当前页面跳转
  a.download = ""; // 让浏览器自动处理文件名
  const urlWithToken = new URL(href);
  urlWithToken.searchParams.set("token", getToken());
  a.href = urlWithToken.toString();
  a.click();
  return Promise.resolve(); // 立即返回，不等待下载完成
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
  downloadBackupFile,
  download
}
