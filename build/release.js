const path = require('path');
const fs = require('fs');

// 获取当前日期函数
const getNowFormatDate = () => {
    let date = new Date(),
        year = date.getFullYear(), //获取完整的年份(4位)
        month = date.getMonth() + 1, //获取当前月份(0-11,0代表1月)
        strDate = date.getDate() // 获取当前日(1-31)
    if (month < 10) month = `0${month}` // 如果月份是个位数，在前面补0
    if (strDate < 10) strDate = `0${strDate}` // 如果日是个位数，在前面补0

    return `${year}-${month}-${strDate}`
}

const setReleaseTime = () => {
    // 获取当前命令行上下文路径
    const currentDirectory = process.cwd();

    // 获取 package.json 文件中的版本号
    const packageJsonPath = path.join(currentDirectory, 'package.json');
    const packageJsonContent = fs.readFileSync(packageJsonPath, 'utf8');
    const packageJson = JSON.parse(packageJsonContent);
    packageJson.releaseTime = getNowFormatDate();

    // 更新 package.json 文件中的版本号

    fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
}

setReleaseTime();