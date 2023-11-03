'use strict';
import {ssoRequest} from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

const queryLicense = () => {
  return ssoRequest({
    url: 'api/v1/sso/license',
    method: 'get',
  })
}

const queryLicenseStatus = () => {
  return ssoRequest({
    url: 'api/v1/sso/license/getStatus',
    method: 'get',
  })
}
const licenseDownload = () => {
  const href = server.getServer().sso + '/api/v1/sso/license/download'
  let xhr = new XMLHttpRequest()
  xhr.open('GET', href, true)
  // xhr.setRequestHeader("token", getToken())
  xhr.responseType ='blob'
  xhr.onload = function (e){
    if(this.status == 200){
      let fileName = null
      let contentDisposition = xhr.getResponseHeader('Content-disposition')
      if(contentDisposition) {
        fileName = window.decodeURI(contentDisposition.split('=')[1], 'UTF-8')
        if(fileName.indexOf(';')>=0)
          fileName = fileName.substring(0, fileName.indexOf(';'))
      }
      let blob = this.response
      let a = document.createElement('a')
      let url = URL.createObjectURL(blob)
      a.href = url
      a.target = "_blank"
      fileName && (a.download = fileName)
      a.click()
      window.URL.revokeObjectURL(url)
    }
  }
  //发送请求
  xhr.send()
}

const licenseUpload = (data) => {
  return ssoRequest({
    url: 'api/v1/sso/license/upload',
    method: 'post',
    data: data,
  })
}

export default {
  queryLicense,
  queryLicenseStatus,
  licenseDownload,
  licenseUpload,
}
