function init() {
  let promises = [];
  let p1 = new Promise((resolve,reject)=>{
    let xhr= new XMLHttpRequest();
    xhr.open('get','server.json',true);
    xhr.onload=function(){
        if(xhr.status==200){
          localStorage.setItem('hiteserver', xhr.responseText);
          resolve(xhr.responseText);
        }else{
            reject(null);
        }
    }
    xhr.onerror = function(){
        reject(null);
    }
    xhr.send(null);
  });

  let p2 = new Promise((resolve,reject)=>{
    let xhr= new XMLHttpRequest();
    xhr.open('get','config.json',true);
    xhr.onload=function(){
        if(xhr.status==200){
          localStorage.setItem('hiteconfig', xhr.responseText);
          resolve(xhr.responseText);
        }else{
            reject(null);
        }
    }
    xhr.onerror = function(){
        reject(null);
    }
    xhr.send(null);
  });

  let p3 = new Promise((resolve,reject)=>{
    let xhr= new XMLHttpRequest();
    xhr.open('get','hideSubMenus.json',true);
    xhr.onload=function(){
        if(xhr.status==200){
          localStorage.setItem('hiteHideSubMenu', xhr.responseText);
          resolve(xhr.responseText);
        }else{
            reject(null);
        }
    }
    xhr.onerror = function(){
        reject(null);
    }
    xhr.send(null);
  });
  promises.push(p1);
  promises.push(p2);
  promises.push(p3);
  return new Promise((resolve,reject)=>{
    Promise.all(promises).then(() =>
    resolve(true)
  ).catch(err =>{
    reject(err);
    });
  });
}

function getServer(){
  let text = localStorage.getItem('hiteserver');
  return JSON.parse(text);
}

function getConfig(){
  return getSystemConfig().services;
}

function getHideMenu() {
  let text = localStorage.getItem('hiteHideSubMenu');
  return JSON.parse(text);
}

export default {
  init,
  getServer,
  getHideMenu
}
