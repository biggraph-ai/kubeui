import dayjs from "dayjs";

// Formats a number as a string with up to two decimal places.
export const formatDecimal = (value: number | null | undefined): string => {
  if (value == null || isNaN(value)) {
    return '0';
  }

  return value % 1 === 0
    ? value.toString()
    : value.toFixed(2);
}

export const formatDate = (date: string): string => {
    const utcDate = dayjs.utc(date);
    return date && utcDate.isValid()
      ? utcDate.format('MMMM D, YYYY [at] HH:mm:ss.SSS')
      : '';
}
