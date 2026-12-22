const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { scopedContractorId } = require('../utils/scope');
const { dayRange } = require('../utils/dateRange');
const { buildAuditMessage, actorLabel } = require('../utils/auditMessage');
const { markUserRead, markUserAllRead, isUserRead } = require('../utils/userNotificationReads');
const { LICENSE_EXPIRY_WINDOW_DAYS, COMPLIANCE_90_DAY_THRESHOLD } = require('../config/notificationConfig');

const LICENSE_FIELDS = [
  { field: 'shopActExpiryDate', label: 'Shop Act license' },
  { field: 'labourLicenseExpiry', label: 'Labour license' },
  { field: 'wcExpiryDate', label: 'WC policy' },
  { field: 'bocwExpiryDate', label: 'BOCW registration' },
];

const GATE_LOG_SCAN_WINDOW_DAYS = 30;

async function createIfNotExists({ type, message, entityType, entityId, contractorId }) {
  const existing = await prisma.notification.findFirst({ where: { type, entityId, entityType, isRead: false } });
  if (existing) return null;
  return prisma.notification.create({ data: { type, message, entityType, entityId, contractorId } });
}

async function checkKycMissing() {
  const workers = await prisma.worker.findMany({
    where: { status: 'ACTIVE', OR: [{ idFrontUrl: null }, { idBackUrl: null }, { photoUrl: null }] },
    select: { id: true, workerCode: true, firstName: true, lastName: true, contractorId: true },
  });
  for (const w of workers) {
    await createIfNotExists({
      type: 'KYC_MISSING',
      message: `${w.firstName} ${w.lastName} (${w.workerCode}) has incomplete KYC documents`,
      entityType: 'worker',
      entityId: w.id,
      contractorId: w.contractorId,
    });
  }
}

async function checkCompliance90Day() {
  const trackers = await prisma.complianceTracker.findMany({
    where: { continuousDaysCount: { gte: COMPLIANCE_90_DAY_THRESHOLD }, form90Generated: false },
    include: { worker: { select: { workerCode: true, firstName: true, lastName: true } } },
  });
  for (const t of trackers) {
    await createIfNotExists({
      type: 'COMPLIANCE_90_DAY',
      message: `${t.worker.firstName} ${t.worker.lastName} (${t.worker.workerCode}) has reached ${t.continuousDaysCount} continuous days — 90-Days Form not yet generated`,
      entityType: 'worker',
      entityId: t.workerId,
      contractorId: t.contractorId,
    });
  }
}

async function checkGateMismatch() {
  // Bounded to a recent window so this stays a fast daily check rather than
  // re-scanning the entire gate log history every run.
  const since = new Date(Date.now() - GATE_LOG_SCAN_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  const gateLogs = await prisma.gateLog.findMany({
    where: { timestamp: { gte: since } },
    include: { worker: { select: { workerCode: true, firstName: true, lastName: true, contractorId: true } } },
  });

  for (const log of gateLogs) {
    const day = new Date(Date.UTC(log.timestamp.getUTCFullYear(), log.timestamp.getUTCMonth(), log.timestamp.getUTCDate()));
    const attendance = await prisma.attendance.findUnique({
      where: { workerId_date: { workerId: log.workerId, date: day } },
    });
    if (attendance) continue;

    await createIfNotExists({
      type: 'GATE_MISMATCH',
      message: `${log.worker.firstName} ${log.worker.lastName} (${log.worker.workerCode}) had a gate ${log.direction.toLowerCase()} entry on ${day.toISOString().slice(0, 10)} with no matching attendance record`,
      entityType: 'gateLog',
      entityId: log.id,
      contractorId: log.worker.contractorId,
    });
  }
}

async function checkLicenseExpiring() {
  const today = new Date();
  const warningDate = new Date(today.getTime() + LICENSE_EXPIRY_WINDOW_DAYS * 24 * 60 * 60 * 1000);

  const contractors = await prisma.contractor.findMany({
    where: { status: 'ACTIVE' },
    select: { id: true, contractorName: true, ...Object.fromEntries(LICENSE_FIELDS.map((f) => [f.field, true])) },
  });
  for (const c of contractors) {
    for (const { field, label } of LICENSE_FIELDS) {
      const expiryDate = c[field];
      if (!expiryDate || expiryDate > warningDate) continue;
      await createIfNotExists({
        type: 'LICENSE_EXPIRING',
        message: `${c.contractorName}'s ${label} expires on ${expiryDate.toISOString().slice(0, 10)}`,
        entityType: 'contractor',
        entityId: c.id,
        contractorId: c.id,
      });
    }
  }

  const policies = await prisma.policy.findMany({
    where: { validDate: { lte: warningDate } },
    select: { id: true, policyName: true, validDate: true, contractorId: true, contractor: { select: { contractorName: true } } },
  });
  for (const p of policies) {
    await createIfNotExists({
      type: 'LICENSE_EXPIRING',
      message: `${p.contractor.contractorName}'s policy "${p.policyName}" expires on ${p.validDate.toISOString().slice(0, 10)}`,
      entityType: 'policy',
      entityId: p.id,
      contractorId: p.contractorId,
    });
  }
}

async function runNotificationChecks() {
  await checkKycMissing();
  await checkCompliance90Day();
  await checkGateMismatch();
  await checkLicenseExpiring();
}

async function list(user, { page = 1, limit = 20, isRead, date } = {}) {
  page = Number(page) || 1;
  limit = Number(limit) || 20;
  const scoped = await scopedContractorId(user);
  const userId = user?.id;

  const filterIsRead = isRead === 'true' ? true : isRead === 'false' ? false : undefined;

  const where = {
    ...(scoped ? { contractorId: scoped } : {}),
    ...(date === 'today' ? { createdAt: dayRange(new Date().toISOString().slice(0, 10)) } : {}),
  };

  const dbNotifications = await prisma.notification.findMany({
    where,
    include: { contractor: { select: { contractorName: true } } },
    orderBy: { createdAt: 'desc' },
    take: 150,
  });

  const mappedDbNotifs = dbNotifications.map((n) => {
    const read = Boolean(n.isRead || isUserRead(userId, n.id, n.createdAt));
    return { ...n, isRead: read };
  });

  // Include recent activity actions done by contractor / supervisor so everyone gets notified!
  let auditNotifications = [];
  try {
    const auditWhere = {
      ...(scoped ? { contractorId: scoped } : {}),
      ...(date === 'today' ? { timestamp: dayRange(new Date().toISOString().slice(0, 10)) } : {}),
    };
    const auditLogs = await prisma.auditLog.findMany({
      where: auditWhere,
      include: {
        user: { select: { fullName: true, loginId: true, role: true } },
        contractor: { select: { contractorName: true } },
      },
      orderBy: { timestamp: 'desc' },
      take: 150,
    });
    auditNotifications = auditLogs.map((log) => {
      const id = `audit-${log.id}`;
      const read = Boolean(isUserRead(userId, id, log.timestamp));
      return {
        id,
        type: 'ACTIVITY',
        message: `${actorLabel(log.user)}: ${buildAuditMessage(log)}`,
        entityType: log.entityType,
        entityId: log.entityId,
        contractorId: log.contractorId,
        contractor: log.contractor,
        isRead: read,
        createdAt: log.timestamp,
      };
    });
  } catch {
    // ignore
  }

  let merged = [...mappedDbNotifs, ...auditNotifications].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  if (filterIsRead !== undefined) {
    merged = merged.filter((item) => item.isRead === filterIsRead);
  }

  const total = merged.length;
  const paged = merged.slice((page - 1) * limit, page * limit);

  return { data: paged, total, page, limit };
}

async function markAsRead(id, user) {
  markUserRead(user?.id, id);

  if (String(id).startsWith('audit-')) {
    return { id, isRead: true };
  }
  const notification = await prisma.notification.findUnique({ where: { id } });
  if (!notification) throw new ApiError(404, 'Notification not found');

  const scoped = await scopedContractorId(user);
  if (scoped && notification.contractorId !== scoped) {
    throw new ApiError(404, 'Notification not found');
  }

  return prisma.notification.update({ where: { id }, data: { isRead: true } });
}

async function markAllAsRead(user) {
  markUserAllRead(user?.id);
  const scoped = await scopedContractorId(user);
  await prisma.notification.updateMany({
    where: { isRead: false, ...(scoped ? { contractorId: scoped } : {}) },
    data: { isRead: true },
  });
}

module.exports = { runNotificationChecks, list, markAsRead, markAllAsRead };
