const { doctors, slots, tokens, Doctor, Slot, Token } = require('./models');
const { allocateToken, cancelToken, insertEmergencyToken } = require('./utils/allocation');
const { randomUUID } = require('crypto');

function simulateOPDDay() {
  console.log('=== OPD Day Simulation Started ===\n');

  const doctor1 = createDoctor('Dr. Smith', [
    { startTime: '09:00', endTime: '10:00', maxCapacity: 5 },
    { startTime: '10:00', endTime: '11:00', maxCapacity: 5 }
  ]);

  const doctor2 = createDoctor('Dr. Johnson', [
    { startTime: '09:00', endTime: '10:00', maxCapacity: 4 },
    { startTime: '10:00', endTime: '11:00', maxCapacity: 4 }
  ]);

  const doctor3 = createDoctor('Dr. Williams', [
    { startTime: '09:00', endTime: '10:00', maxCapacity: 6 },
    { startTime: '10:00', endTime: '11:00', maxCapacity: 6 }
  ]);

  console.log('Doctors created:');
  console.log(`- ${doctor1.name}: ${doctor1.slots.length} slots`);
  console.log(`- ${doctor2.name}: ${doctor2.slots.length} slots`);
  console.log(`- ${doctor3.name}: ${doctor3.slots.length} slots\n`);

  const slot1 = doctor1.slots[0];
  const slot2 = doctor2.slots[0];
  const slot3 = doctor3.slots[0];

  console.log('=== Booking Phase ===');
  const bookings = [
    { slotId: slot1, patientId: 'P001', sourceType: 'online' },
    { slotId: slot1, patientId: 'P002', sourceType: 'walk_in' },
    { slotId: slot1, patientId: 'P003', sourceType: 'follow_up' },
    { slotId: slot1, patientId: 'P004', sourceType: 'paid_priority' },
    { slotId: slot1, patientId: 'P005', sourceType: 'online' },
    { slotId: slot1, patientId: 'P006', sourceType: 'walk_in' },
    { slotId: slot1, patientId: 'P007', sourceType: 'online' },

    { slotId: slot2, patientId: 'P008', sourceType: 'follow_up' },
    { slotId: slot2, patientId: 'P009', sourceType: 'paid_priority' },
    { slotId: slot2, patientId: 'P010', sourceType: 'online' },
    { slotId: slot2, patientId: 'P011', sourceType: 'walk_in' },
    { slotId: slot2, patientId: 'P012', sourceType: 'online' }
  ];

  const tokenIds = [];
  for (const booking of bookings) {
    const tokenId = bookToken(booking.slotId, booking.patientId, booking.sourceType);
    tokenIds.push(tokenId);
  }

  console.log('\n=== Current Slot States ===');
  logSlotState(slot1);
  logSlotState(slot2);
  logSlotState(slot3);

  console.log('\n=== Cancellation Phase ===');
  console.log('Cancelling token for P004 (paid_priority)...');
  cancelToken(tokenIds[3]);

  console.log('After cancellation:');
  logSlotState(slot1);

  console.log('\n=== Emergency Phase ===');
  console.log('Inserting emergency for P013...');
  const emergencyTokenId = insertEmergency(slot1, 'P013');

  console.log('After emergency insertion:');
  logSlotState(slot1);

  console.log('\n=== Final Slot Allocations ===');
  logSlotState(slot1);
  logSlotState(slot2);
  logSlotState(slot3);

  console.log('\n=== Simulation Complete ===');
}

function createDoctor(name, slotData) {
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
  return doctor;
}

function bookToken(slotId, patientId, sourceType) {
  const tokenId = randomUUID();
  const slot = slots.get(slotId);
  const token = new Token(tokenId, patientId, slot.doctorId, slotId, sourceType);
  tokens.set(tokenId, token);

  const allocated = allocateToken(tokenId);
  console.log(`Booked ${sourceType} for ${patientId}: ${allocated ? 'allocated' : 'waiting'}`);
  return tokenId;
}

function insertEmergency(slotId, patientId) {
  const tokenId = randomUUID();
  const slot = slots.get(slotId);
  const token = new Token(tokenId, patientId, slot.doctorId, slotId, 'emergency');
  tokens.set(tokenId, token);

  insertEmergencyToken(tokenId);
  return tokenId;
}

function logSlotState(slotId) {
  const slot = slots.get(slotId);
  const doctor = doctors.get(slot.doctorId);

  console.log(`\nSlot: ${doctor.name} ${slot.startTime}-${slot.endTime}`);
  console.log(`Capacity: ${slot.allocatedTokens.length}/${slot.maxCapacity}`);
  console.log('Allocated:');
  for (const tokenId of slot.allocatedTokens) {
    const token = tokens.get(tokenId);
    console.log(`  - ${token.patientId} (${token.sourceType})`);
  }
  console.log('Waiting:');
  for (const tokenId of slot.waitingQueue) {
    const token = tokens.get(tokenId);
    console.log(`  - ${token.patientId} (${token.sourceType})`);
  }
}

// Run simulation
simulateOPDDay();
