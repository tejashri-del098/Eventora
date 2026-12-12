import { afterAll, beforeEach } from 'vitest';
import { testDb } from '../helpers/testDb.js';

/** Wipes every table before each test so tests never depend on each other. */
beforeEach(async () => {
  await testDb.$transaction([
    testDb.notification.deleteMany(),
    testDb.review.deleteMany(),
    testDb.waitlistEntry.deleteMany(),
    testDb.savedEvent.deleteMany(),
    testDb.booking.deleteMany(),
    testDb.event.deleteMany(),
    testDb.user.deleteMany(),
  ]);
});

afterAll(async () => {
  await testDb.$disconnect();
});
