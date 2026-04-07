export const isBefore = (start: Date, end: Date) => {
  return start.getMilliseconds() < end.getMilliseconds();
};

export const isAfter = (start: Date, end: Date) => {
  return isBefore(end, start);
};
