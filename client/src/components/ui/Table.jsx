import Loader from './Loader';
import EmptyState from './EmptyState';

export default function Table({
  columns = [],
  data = [],
  rowKey = 'id',
  loading = false,
  emptyTitle = 'No data available',
  emptyDescription = 'No records match your current criteria.',
}) {
  if (loading) {
    return <Loader label="Loading records..." />;
  }

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={row[rowKey] ?? idx}>
              {columns.map((col) => (
                <td key={col.key}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
