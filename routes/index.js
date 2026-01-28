const express = require('express');
const { randomUUID } = require('crypto');
const { doctors, slots, tokens, Doctor, Slot, Token } = require('../models');
const { allocateToken, cancelToken, insertEmergencyToken } = require('../utils/allocation');

const router = express.Router();

router.post('/doctors', (req, res) => {
  const { name, slots: slotData } = req.body;

  if (!name || !Array.isArray(slotData)) {
    return res.status(400).json({ error: 'Name and slots array required' });
  }

  const doctorId = randomUUID();
  const slotIds = [];

  for (const s of slotData) {
    const slotId = randomUUID();
    const slot = new Slot(slotId, doctorId, s.startTime, s.endTime, s.maxCapacity);
    slots.set(slotId, slot);
    slotIds.push(slotId);
  }

  const doctor = new Doctor(doctorId, name, slotIds);
  doctors.set(doctorId, doctor);

  res.status(201).json({ doctorId, name, slots: slotIds });
});

router.post('/tokens', (req, res) => {
  const { doctorId, slotId, patientId, sourceType } = req.body;

  if (!doctorId || !slotId || !patientId || !sourceType) {
    return res.status(400).json({ error: 'doctorId, slotId, patientId, sourceType required' });
  }

  const doctor = doctors.get(doctorId);
  const slot = slots.get(slotId);

  if (!doctor || !slot || !doctor.slots.includes(slotId)) {
    return res.status(404).json({ error: 'Doctor or slot not found' });
  }

  const tokenId = randomUUID();
  const token = new Token(tokenId, patientId, doctorId, slotId, sourceType);
  tokens.set(tokenId, token);

  const allocated = allocateToken(tokenId);

  res.status(201).json({
    tokenId,
    status: token.status,
    allocated
  });
});

router.post('/tokens/cancel', (req, res) => {
  const { tokenId } = req.body;

  if (!tokenId) {
    return res.status(400).json({ error: 'tokenId required' });
  }

  const token = tokens.get(tokenId);
  if (!token) {
    return res.status(404).json({ error: 'Token not found' });
  }

  cancelToken(tokenId);

  res.json({ message: 'Token cancelled', tokenId });
});

router.post('/tokens/emergency', (req, res) => {
  const { doctorId, slotId, patientId } = req.body;

  if (!doctorId || !slotId || !patientId) {
    return res.status(400).json({ error: 'doctorId, slotId, patientId required' });
  }

  const doctor = doctors.get(doctorId);
  const slot = slots.get(slotId);

  if (!doctor || !slot || !doctor.slots.includes(slotId)) {
    return res.status(404).json({ error: 'Doctor or slot not found' });
  }

  const tokenId = randomUUID();
  const token = new Token(tokenId, patientId, doctorId, slotId, 'emergency');
  tokens.set(tokenId, token);

  insertEmergencyToken(tokenId);

  res.status(201).json({
    tokenId,
    status: token.status
  });
});

router.get('/slots/:slotId', (req, res) => {
  const { slotId } = req.params;
  const slot = slots.get(slotId);

  if (!slot) {
    return res.status(404).json({ error: 'Slot not found' });
  }

  const allocated = slot.allocatedTokens.map(id => tokens.get(id));
  const waiting = slot.waitingQueue.map(id => tokens.get(id));

  res.json({
    slotId,
    doctorId: slot.doctorId,
    startTime: slot.startTime,
    endTime: slot.endTime,
    maxCapacity: slot.maxCapacity,
    availableCapacity: slot.availableCapacity,
    allocatedTokens: allocated,
    waitingQueue: waiting
  });
});

router.post('/simulate', (req, res) => {
  res.json({ message: 'Simulation endpoint - use simulate.js script' });
});

module.exports = router;
