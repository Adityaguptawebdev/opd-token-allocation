# OPD Token Allocation


This project implements a backend service for allocating OPD tokens in a hospital setup.  
It handles real-world scenarios like priority patients, emergency insertions, cancellations, and slot capacity limits.

The system is designed to be simple, deterministic, and easy to reason about.


## Tech Stack

- Node.js
- Express
- In-memory storage

## Overview

- Doctors have fixed time slots with capacity limits
- Patients book tokens from different sources
- System handles allocation, waiting lists, and emergencies

## Token Sources & Priority

Priority order (highest to lowest):
1. Emergency
2. Paid priority
3. Follow-up
4. Online
5. Walk-in

## Core Logic

- Allocate tokens if slot has capacity
- If slot full:
  - Emergency bumps lowest priority token to waiting list
  - Others go to waiting list (sorted by priority)
- Cancellations free capacity and reallocate from waiting list

## API Endpoints

- `POST /doctors` - Create doctor with slots
- `POST /tokens` - Book token
- `POST /tokens/cancel` - Cancel token
- `POST /tokens/emergency` - Insert emergency token
- `GET /slots/:slotId` - Get slot status

## Running

```bash
npm install
npm start
```

## Simulation

Test with included simulation script:

```bash
npm run simulate
```

Creates sample doctors, books tokens, simulates cancellations and emergencies.

## Design Notes

- In-memory storage (data lost on restart)
- No database (keeps it simple)
- UUIDs for IDs
- Modular code structure
- Handles edge cases like full slots and invalid inputs
