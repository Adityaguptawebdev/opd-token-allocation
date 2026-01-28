const doctors = new Map();
const slots = new Map();
const tokens = new Map();

const PRIORITIES = {
  emergency: 5,
  paid_priority: 4,
  follow_up: 3,
  online: 2,
  walk_in: 1
};

class Doctor {
  constructor(id, name, slots) {
    this.id = id;
    this.name = name;
    this.slots = slots;
  }
}

class Slot {
  constructor(id, doctorId, startTime, endTime, maxCapacity) {
    this.id = id;
    this.doctorId = doctorId;
    this.startTime = startTime;
    this.endTime = endTime;
    this.maxCapacity = maxCapacity;
    this.allocatedTokens = [];
    this.waitingQueue = [];
  }

  get availableCapacity() {
    return this.maxCapacity - this.allocatedTokens.length;
  }

  isFull() {
    return this.availableCapacity <= 0;
  }
}

class Token {
  constructor(id, patientId, doctorId, slotId, sourceType, status = 'pending') {
    this.id = id;
    this.patientId = patientId;
    this.doctorId = doctorId;
    this.slotId = slotId;
    this.sourceType = sourceType;
    this.priority = PRIORITIES[sourceType];
    this.status = status;
    this.createdAt = new Date();
  }
}

module.exports = {
  doctors,
  slots,
  tokens,
  PRIORITIES,
  Doctor,
  Slot,
  Token
};
