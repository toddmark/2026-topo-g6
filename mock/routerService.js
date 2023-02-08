const mockMenu = require('./data/menu.json');
const mockHideSubMenus = require('./data/hideSubMenus.json');

module.exports = [
  // {
  //   url: '/api/v1/system/menu',
  //   type: 'get',
  //   response: c => {
  //     // return {
  //     //   status: 200,
  //       return mockMenu;
  //     // }
  //   }
  // },
  {
    url: '/api/v1/system/getChildren',
    type: 'get',
    response: c => {
      // return {
      //   status: 200,
      const { name }= c.query
      return {
        status: 200,
        data: mockHideSubMenus[name]? mockHideSubMenus[name]: null
      }
      // }
    }
  },
  
]
