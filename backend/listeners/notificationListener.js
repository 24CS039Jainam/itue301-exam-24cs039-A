const parcelEvents = require('../events/parcelEvents');

function registerNotificationListeners() {
  parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, email }) => {
    try {
      const startTime = new Date().toISOString();
      console.log(
        `[NOTIFY] start | ${startTime} | trackingId=${trackingId} | destination=${destinationCity} | email=${email || 'N/A'}`
      );

      setTimeout(() => {
        try {
          const doneTime = new Date().toISOString();
          console.log(
            `[NOTIFY] done  | ${doneTime} | SMS sent for ${trackingId} (${destinationCity})`
          );
        } catch (innerErr) {
          console.error('[NOTIFY] error during completion:', innerErr.message);
        }
      }, 2000);
    } catch (err) {
      console.error('[NOTIFY] error:', err.message);
    }
  });
}

module.exports = registerNotificationListeners;
