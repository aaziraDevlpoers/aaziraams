const holidayService = require('../services/holidayService');
const asyncHandler = require('../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
  const { contractorId, page, limit } = req.query;
  const result = await holidayService.list({ contractorId, page, limit }, req.user);
  res.json(result);
});

const getById = asyncHandler(async (req, res) => {
  const holiday = await holidayService.getById(req.params.id);
  res.json(holiday);
});

const create = asyncHandler(async (req, res) => {
  const holiday = await holidayService.create(req.body, req.user);
  res.status(201).json(holiday);
});

const update = asyncHandler(async (req, res) => {
  const holiday = await holidayService.update(req.params.id, req.body, req.user);
  res.json(holiday);
});

const remove = asyncHandler(async (req, res) => {
  await holidayService.remove(req.params.id, req.user);
  res.status(204).send();
});

module.exports = { list, getById, create, update, remove };
