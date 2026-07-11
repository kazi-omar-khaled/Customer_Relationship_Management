import { Link } from 'react-router-dom';
import EmailStatusBadge from './EmailStatusBadge';
import { formatDateTime } from '../utils/constants';

const EmailTable = ({ emails }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">To</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sender</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {emails.map((email) => (
            <tr key={email._id} className="hover:bg-gray-50">
              <td className="px-4 py-3">
                <Link to={`/email/${email._id}`} className="font-medium text-primary-600 hover:text-primary-700">
                  {email.subject}
                </Link>
                {!!email.attachments?.length && <p className="text-xs text-gray-400">{email.attachments.length} attachment(s)</p>}
              </td>
              <td className="px-4 py-3 text-sm text-gray-600 truncate max-w-[280px]">
                {(email.recipients || []).join(', ') || '—'}
              </td>
              <td className="px-4 py-3 text-sm text-gray-600">{email.sender?.email || '—'}</td>
              <td className="px-4 py-3">
                <EmailStatusBadge status={email.status} />
              </td>
              <td className="px-4 py-3 text-sm text-gray-600">{formatDateTime(email.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EmailTable;
