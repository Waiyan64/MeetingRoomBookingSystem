/**
 * Time assumptions:
 * - All times are stored and accepted as ISO 8601 UTC strings (e.g. "2026-03-02T09:00:00Z")
 * - startTime must be strictly before endTime
 */

/**
 * Check if two bookings overlap.
 * Overlap condition: startA < endB AND endA > startB
 * Back-to-back (endA === startB) is NOT an overlap.
 *
 * @param {string} startA 
 * @param {string} endA  
 * @param {string} startB 
 * @param {string} endB  
 * @returns {boolean}
 */
const doBookingsOverlap = (startA, endA, startB, endB) => {
  const sA = new Date(startA).getTime();
  const eA = new Date(endA).getTime();
  const sB = new Date(startB).getTime();
  const eB = new Date(endB).getTime();

  // Overlap iff sA < eB AND eA > sB
  return sA < eB && eA > sB;
};

/**
 * Find any existing booking that conflicts with the proposed time range,
 *
 * @param {Array}  bookings   
 * @param {string} startTime  
 * @param {string} endTime    
 * @param {string} [excludeId]
 * @returns {object|null}     
 */
const findConflict = (bookings, startTime, endTime, excludeId = null) => {
  return (
    bookings.find((b) => {
      if (excludeId && b.id === excludeId) return false;
      return doBookingsOverlap(startTime, endTime, b.startTime, b.endTime);
    }) || null
  );
};

export { doBookingsOverlap, findConflict };
