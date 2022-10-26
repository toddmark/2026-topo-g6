export const  dateFormat = (value) => {
    if (!value) return '';
        // console.log(value.toString().length)
        let length = value.toString().length;
    if (length <= 10) {
        return moment(value * 1000).format("YYYY-MM-DD HH:mm:ss");
    }
    return moment(value).format("YYYY-MM-DD HH:mm:ss");
}