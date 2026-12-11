import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const { calendarDate, phoneDisplay } = await import('../lib/format.js');

describe('format', () => {
  it('writes a US phone the way people read it', () => {
    assert.equal(phoneDisplay('+15555550100'), '(555) 555-0100');
    assert.equal(phoneDisplay('555.555.0100'), '(555) 555-0100');
    assert.equal(phoneDisplay('+447700900123'), '+447700900123');
    assert.equal(phoneDisplay(null), null);
  });

  it('formats a calendar date without shifting it a day', () => {
    assert.equal(calendarDate('2026-01-01'), 'Jan 1, 2026');
    assert.equal(calendarDate('2026-01-01T23:30:00-08:00'), 'Jan 1, 2026');
    assert.equal(calendarDate('2026-09-20', { month: 'short', day: 'numeric' }), 'Sep 20');
    assert.equal(calendarDate(null), '');
  });
});
