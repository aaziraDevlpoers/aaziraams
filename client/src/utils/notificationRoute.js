export function getNotificationRoute(notification, role) {
  if (!notification) return '/notifications';

  const type = notification.type;
  const entityType = String(notification.entityType || '').toLowerCase();
  const id = notification.entityId;

  // 1. Worker
  if (entityType === 'worker') {
    return id ? `/workers/${id}` : (role === 'SUPERVISOR' ? '/workers/new' : '/workers');
  }

  // 2. Attendance
  if (entityType === 'attendance') {
    return id ? `/attendance/${id}` : '/attendance';
  }

  // 3. Holiday (Weekly Off / Paid Leave)
  if (entityType === 'holiday') {
    return id ? `/holidays/${id}` : '/holidays';
  }

  // 4. Policy
  if (entityType === 'policy') {
    if (role === 'ADMIN' || role === 'CONTRACTOR') {
      return id ? `/policies/${id}` : '/policies';
    }
    return '/notifications';
  }

  // 5. Contractor
  if (entityType === 'contractor') {
    if (role === 'ADMIN') return id ? `/contractors/${id}` : '/contractors';
    if (role === 'CONTRACTOR') return '/profile';
    return '/notifications';
  }

  // 6. Supervisor
  if (entityType === 'supervisor') {
    if (role === 'ADMIN') return id ? `/supervisors/${id}` : '/supervisors';
    if (role === 'SUPERVISOR') return '/profile';
    return '/notifications';
  }

  // 7. GateLog / Gate mismatch
  if (entityType === 'gatelog' || type === 'GATE_MISMATCH') {
    if (role === 'ADMIN') return '/gate-logs';
    return '/notifications';
  }

  // 8. 90-Days Compliance
  if (type === 'COMPLIANCE_90_DAY') {
    if (role === 'ADMIN' || role === 'SUPERVISOR') return '/reports/90-days';
    return id ? `/workers/${id}` : '/notifications';
  }

  // 9. KYC Missing
  if (type === 'KYC_MISSING') {
    return id ? `/workers/${id}` : '/workers';
  }

  // 10. License Expiring
  if (type === 'LICENSE_EXPIRING') {
    if (role === 'ADMIN') return id ? `/contractors/${id}` : '/contractors';
    if (role === 'CONTRACTOR') return '/policies';
    return '/notifications';
  }

  // 11. Overtime / Fine / Damage / Advance / Accident
  if (['advance', 'overtime', 'fine', 'damage', 'accident'].includes(entityType)) {
    if (role === 'ADMIN') {
      const plural = entityType === 'damage' ? 'damages' : `${entityType}s`;
      return id ? `/${plural}/${id}` : `/${plural}`;
    }
    return '/notifications';
  }

  return '/notifications';
}
