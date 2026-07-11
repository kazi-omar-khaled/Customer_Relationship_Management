import { getRelativeTime } from '../utils/activityHelpers';

const RelativeTime = ({ date, className = '' }) => (
  <time className={`text-xs text-gray-400 ${className}`} dateTime={date} title={new Date(date).toLocaleString()}>
    {getRelativeTime(date)}
  </time>
);

export default RelativeTime;
