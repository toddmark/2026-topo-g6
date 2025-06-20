import { opsRequest } from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

const queryDashboardList = (params) => {
  return opsRequest({
    url: '/api/v1/index/dashboard/list',
    method: 'post',
    data: params
  })
}
const queryAllDashboard = (type) => {
  return opsRequest({
    url: '/api/v1/index/dashboard/queryList/' + type,
    method: 'get',
  })
}

const queryDashboardById = (id) => {
  return opsRequest({
    url: '/api/v1/index/dashboard/' + id,
    method: 'get',
  })
}

const queryDashboardByName = (name) => {
  return opsRequest({
    url: '/api/v1/index/dashboard/getByName/' + name,
    method: 'get',
  })
}

const delDashboard = (idList) => {
  return opsRequest({
    url: 'api/v1/index/dashboard',
    method: 'delete',
    data: idList
  })
}

const editDashboard = (params) => {
  return opsRequest({
    url: 'api/v1/index/dashboard',
    method: 'put',
    data: params
  })
}

const renameDashboard = (params) => {
  return opsRequest({
    url: 'api/v1/index/dashboard/editLabel',
    method: 'put',
    data: params
  })
}

// 导出
const exportDashboard = ({ name }) => {
  return new Promise((resovle, reject) => {
    let href = server.getServer().ops + `/api/v1/index/dashboard/export/${name}`
    let xhr = new XMLHttpRequest()
    xhr.open('GET', href, true)
    xhr.setRequestHeader("token", getToken())
    xhr.responseType = 'blob'
    xhr.timeout = 30000
    xhr.onload = function (e) {
      if (this.status == 200) {
        let blob = this.response
        let url = URL.createObjectURL(blob)
        if(blob.type !== 'application/json') {
          let fileName = null
          let contentDisposition = xhr.getResponseHeader('Content-disposition')
          if (contentDisposition) {
            fileName = window.decodeURI(contentDisposition.split('=')[1], 'UTF-8')
            if (fileName.indexOf(';') >= 0)
              fileName = fileName.substring(0, fileName.indexOf(';'))
          }
          let a = document.createElement('a')
          a.href = url
          a.target = "_blank"
          fileName && (a.download = fileName)
          a.click()
          window.URL.revokeObjectURL(url)
          resovle()
        } else {
          axios({
            url: url,
            method: 'GET',
            headers: {
              token: getToken()
            }
          }).then(res=>{
            if(res.status === 200) {
              if(res.data == 200) {
                resovle(res.data.data)
              } else {
                reject(res.data.message)
              }
            } else {
              reject(res.statusText)
            }
          }).catch(function(err){
            console.log(err)
          })
        }
      } else {
        reject(this.message)
      }
    }
    xhr.onerror = function (e) {
      console.log("onerror")
      reject(e);
    }
    xhr.onabort = function (e) {
      console.log("onabort")
      reject(e);
    }
    xhr.ontimeout = function (e) {
      console.log("ontimeout", e, typeof e)
      reject(e);
    }
    //发送请求
    xhr.send();

  })
};

const addDashboard= (params) => {
  return opsRequest({
    url: 'api/v1/index/dashboard',
    method: 'post',
    data: params
  })
}

export default {
  queryDashboardList,
  queryAllDashboard,
  queryDashboardById,
  queryDashboardByName,
  delDashboard,
  editDashboard,
  addDashboard,
  renameDashboard,
  exportDashboard,
}
