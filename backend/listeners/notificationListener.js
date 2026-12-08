const parcelEvents = require('../events/parcelEvents');

let registered = false;

function registerNotificationListeners() {
  if (registered) return;
  registered = true;

  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
    try {
      const startTs = new Date().toISOString();
      console.log(
        `[NOTIFY] start | ${startTs} | trackingId=${trackingId} | destination=${destinationCity} | email=${email}`
      );

      // Simulate 2-second asynchronous SMS notification
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const doneTs = new Date().toISOString();
      console.log(
        `[NOTIFY] done  | ${doneTs} | trackingId=${trackingId} | SMS dispatched to ${email}`
      );
    } catch (err) {
      console.error('[NOTIFY] error |', err.message);
    }
  });
}

module.exports = registerNotificationListeners;
