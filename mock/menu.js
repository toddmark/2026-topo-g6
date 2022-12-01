const mockMenu = require('./data/menu.json');

module.exports = [
  {
    url: '/ops/api/menu',
    type: 'get',
    response: c => {
      // return {
      //   status: 200,
        return mockMenu;
      // }
    }
  }
]
