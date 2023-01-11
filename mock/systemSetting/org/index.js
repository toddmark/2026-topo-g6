const mockOrgTree = require('./orgTree.json');
const mockOrgInfo = require('./orgInfo.json');

module.exports = [
  {
    url: '/systemSetting/api/saveOrg',
    type: 'post',
    response: c => {
      return {
        status: 200,
      }
    }
  },
  {
    url: '/systemSetting/api/orgtree',
    type: 'get',
    response: c => {
      // return {
      //   status: 200,
        return mockOrgTree;
      // }
    }
  },
  {
    url: '/systemSetting/api/saveOrgTree',
    type: 'post',
    response: c => {
      return {
        status: 200,
      }
    }
  },
  {
    url: '/systemSetting/api/orginfo',
    type: 'get',
    response: c => {
      const { id }= c.query
      let orgI = null
      for(let i = 0; i < mockOrgInfo.length; i++) {
        if(id == mockOrgInfo[i].id) {
          orgI = mockOrgInfo[i]
          break
        }
      }
      return {
        status: 200,
        data: orgI
      }
    }
  },
  {
    url: '/systemSetting/api/deleteOrg',
    type: 'get',
    response: c => {
      if(['11', '12', '122'].includes(c.query.id)) {
        return {
          status: 100,
          message: '此组织不能删除'
        }
      } else {
        return {
          status: 200
        }
      }
    }
  }
]