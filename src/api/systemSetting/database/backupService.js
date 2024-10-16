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

export default {
  queryBackupList,
  deleteBackup,
  getBackupSettings,
  editBackupSettings,
  restoreBackup,
  manualBackup
}
