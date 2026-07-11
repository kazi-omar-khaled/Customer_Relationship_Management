import { EMAIL_STATUS_COLORS } from '../utils/emailConstants';

const EmailStatusBadge = ({ status }) => {
  const cls = EMAIL_STATUS_COLORS[status] || 'bg-gray-100 text-gray-700';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      {status}
    </span>
  );
};

export default EmailStatusBadge;
