const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { scopedContractorId } = require('../utils/scope');
const recordAudit = require('../utils/auditLog');

async function list({ contractorId, page = 1, limit = 100 }, user) {
  page = Number(page) || 1;
  limit = Number(limit) || 100;
  const scoped = await scopedContractorId(user);
  const targetContractor = scoped || contractorId;
  const where = targetContractor ? { OR: [{ contractorId: targetContractor }, { contractorId: null }] } : {};

  const [data, total] = await Promise.all([
    prisma.holiday.findMany({
      where,
      include: { contractor: { select: { contractorName: true } } },
      orderBy: { date: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.holiday.count({ where }),
  ]);

  return { data, total, page: Number(page), limit: Number(limit) };
}

async function getById(id) {
  const holiday = await prisma.holiday.findUnique({
    where: { id },
    include: { contractor: { select: { contractorName: true } } },
  });
  if (!holiday) throw new ApiError(404, 'Holiday not found');
  return holiday;
}

async function create(data, user) {
  const scoped = await scopedContractorId(user);
  const effectiveContractorId = scoped || data.contractorId || null;

  const result = await prisma.holiday.create({
    data: {
      ...data,
      contractorId: effectiveContractorId,
    },
    include: { contractor: { select: { contractorName: true } } },
  });

  if (user) {
    await recordAudit({
      userId: user.id,
      action: 'CREATE_HOLIDAY',
      entityType: 'Holiday',
      entityId: result.id,
      contractorId: effectiveContractorId,
      newValue: result,
    });
  }

  return result;
}

async function update(id, data, user) {
  const before = await getById(id);
  const scoped = await scopedContractorId(user);
  if (scoped && before.contractorId && before.contractorId !== scoped) {
    throw new ApiError(403, 'Not authorized to edit this holiday');
  }

  const effectiveContractorId = scoped || data.contractorId || before.contractorId || null;

  const updated = await prisma.holiday.update({
    where: { id },
    data: {
      ...data,
      contractorId: effectiveContractorId,
    },
    include: { contractor: { select: { contractorName: true } } },
  });

  if (user) {
    await recordAudit({
      userId: user.id,
      action: 'UPDATE_HOLIDAY',
      entityType: 'Holiday',
      entityId: id,
      contractorId: effectiveContractorId,
      oldValue: before,
      newValue: updated,
    });
  }

  return updated;
}

async function remove(id, user) {
  const before = await getById(id);
  const scoped = await scopedContractorId(user);
  if (scoped && before.contractorId && before.contractorId !== scoped) {
    throw new ApiError(403, 'Not authorized to delete this holiday');
  }

  await prisma.holiday.delete({ where: { id } });

  if (user) {
    await recordAudit({
      userId: user.id,
      action: 'DELETE_HOLIDAY',
      entityType: 'Holiday',
      entityId: id,
      contractorId: before.contractorId,
      oldValue: before,
    });
  }
}

module.exports = { list, getById, create, update, remove };
