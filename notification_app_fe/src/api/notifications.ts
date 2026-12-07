export type NotificationType = 'Placement' | 'Result' | 'Event';

interface StoredNotice {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  date: string;
}

export async function fetchNotifications(
  page = 1,
  limit = 10,
  filter = ''
) {
  const saved = localStorage.getItem('campus-notifications-v2');
  const notices: StoredNotice[] = saved ? JSON.parse(saved) : [];

  return notices
    .filter(n => !filter || n.type === filter)
    .slice((page - 1) * limit, page * limit)
    .map(n => ({
      ID: n.id,
      Type: n.type,
      Message: `${n.title}: ${n.message}`,
      Timestamp: n.date
    }));
}
