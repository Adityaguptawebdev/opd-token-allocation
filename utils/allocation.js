const { slots, tokens, PRIORITIES } = require('../models');

function allocateToken(tokenId) {
  const token = tokens.get(tokenId);
  const slot = slots.get(token.slotId);

  if (!slot.isFull()) {
    slot.allocatedTokens.push(tokenId);
    token.status = 'allocated';
    return true;
  }

  if (token.sourceType === 'emergency') {
    const lowestPriorityTokenId = findLowestPriorityToken(slot.allocatedTokens);
    if (lowestPriorityTokenId) {
      const index = slot.allocatedTokens.indexOf(lowestPriorityTokenId);
      slot.allocatedTokens.splice(index, 1);
      const bumpedToken = tokens.get(lowestPriorityTokenId);
      bumpedToken.status = 'waiting';
      slot.waitingQueue.push(lowestPriorityTokenId);
      sortWaitingQueue(slot.waitingQueue);

      slot.allocatedTokens.push(tokenId);
      token.status = 'allocated';
      return true;
    }
  }

  slot.waitingQueue.push(tokenId);
  sortWaitingQueue(slot.waitingQueue);
  token.status = 'waiting';
  return false;
}

function cancelToken(tokenId) {
  const token = tokens.get(tokenId);
  const slot = slots.get(token.slotId);

  let index = slot.allocatedTokens.indexOf(tokenId);
  if (index !== -1) {
    slot.allocatedTokens.splice(index, 1);
  } else {
    index = slot.waitingQueue.indexOf(tokenId);
    if (index !== -1) {
      slot.waitingQueue.splice(index, 1);
    }
  }

  token.status = 'cancelled';

  if (slot.waitingQueue.length > 0 && !slot.isFull()) {
    const nextTokenId = slot.waitingQueue.shift();
    slot.allocatedTokens.push(nextTokenId);
    const nextToken = tokens.get(nextTokenId);
    nextToken.status = 'allocated';
  }
}

function insertEmergencyToken(tokenId) {
  allocateToken(tokenId);
}

function findLowestPriorityToken(allocatedTokens) {
  let lowest = null;
  let lowestPriority = Infinity;

  for (const id of allocatedTokens) {
    const token = tokens.get(id);
    if (token.priority < lowestPriority) {
      lowestPriority = token.priority;
      lowest = id;
    }
  }

  return lowest;
}

function sortWaitingQueue(waitingQueue) {
  waitingQueue.sort((a, b) => {
    const tokenA = tokens.get(a);
    const tokenB = tokens.get(b);
    return tokenB.priority - tokenA.priority;
  });
}

module.exports = {
  allocateToken,
  cancelToken,
  insertEmergencyToken
};
