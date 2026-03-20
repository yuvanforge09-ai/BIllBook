export const getLastDayOfMonth = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const targetDate = new Date(year, month + 1, 0);
  return targetDate.toISOString().split('T')[0];
};

export const getCustomDueDate = (date, day) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const targetDay = Math.min(day, lastDay);
  const targetDate = new Date(year, month, targetDay, 12, 0, 0); // avoid timezone issues
  return targetDate.toISOString().split('T')[0];
};

export const formatRelativeTime = (isoString) => {
  const date = new Date(isoString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  
  if (diffInSeconds < 60) return "just now";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''} ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return `yesterday`;
  return `${diffInDays} day${diffInDays !== 1 ? 's' : ''} ago`;
};

export const formatMonthYear = (monthYearString) => {
  const [m, y] = monthYearString.split('-');
  const date = new Date(parseInt(y), parseInt(m) - 1);
  return date.toLocaleString('default', { month: 'long', year: 'numeric' });
};
