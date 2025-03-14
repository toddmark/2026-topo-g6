export const getStringNumber =(from, to) => {
  if (from > to) {
    throw new Error('起始值不能大于结束值');
  }
  const result = [];
  for (let i = from; i <= to; i++) {
    result.push(i.toString());
  }
  return result;
}
