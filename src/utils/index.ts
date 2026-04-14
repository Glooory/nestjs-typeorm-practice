export const getPaginationOffset = (page: number, pageSize: number): number => {
  if (page <= 0 || pageSize <= 0) {
    return 0;
  }

  return (page - 1) * pageSize;
};
