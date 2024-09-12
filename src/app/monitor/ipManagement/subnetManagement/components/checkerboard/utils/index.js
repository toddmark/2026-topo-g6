export const getGroupName = ({ total = 255, groupSize = 21 } = {}) => {
  const groupName = [];
  let count = 0;
  let start = 0;
  let end = -1;

  for (let i = 0; i <= total; i++) {
    count++;

    if (count === groupSize || i === total) {
      count = 0;
      start = end + 1;
      end = i;

      groupName.push({ start, end });
    }
  }

  return groupName;
};
