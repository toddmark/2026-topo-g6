const mockPersonList = require('./personList.json');
const mockPersonInfo = require('./personInfo.json');


module.exports = [
  {
    url: '/sso/api/system/personList',
    type: 'get',
    response: c => {
      let { orgId, currentPage, pageSize } = c.query
      currentPage = Number.parseInt(currentPage)
      pageSize = Number.parseInt(pageSize)
      for(let v of mockPersonList.values()) {
        if(v.orgId == orgId) {
          const ps = v.persons
          const result = ps.slice((currentPage-1)*pageSize, currentPage*pageSize)
          return {
            status: 200,
            data: {
              total: ps.length,
              data: result
            }
          }
        }
      }
      return {
        status: 200,
        data: {
          total: 0,
          data: []
        }
      }
    }
  },
  {
    url: '/sso/api/system/savePerson',
    type: 'post',
    response: c => {
      return {
        status: 200,
      }
    }
  },
  {
    url: '/sso/api/system/batchDeletePerson',
    type: 'get',
    response: c => {
      return {
        status: 200
      }
    }
  },
  {
    url: '/sso/api/system/deletePerson',
    type: 'get',
    response: c => {
      return {
        status: 200
      }
    }
  },
  {
    url: '/sso/api/system/getPersonInfo',
    type: 'get',
    response: c => {
      let { uuid } = c.query
      for(let v of mockPersonInfo.values()) {
        if (v.uuid == uuid) {
          return {
            status: 200,
            data: v
          }
        }
      }
      return {
        status: 200,
        data: null
      }
    }
  }
]
