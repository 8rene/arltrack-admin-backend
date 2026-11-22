import axios from "axios";

// ================================
//  Admin-backend email service
//  Every email goes through ONE shared EmailJS "passthrough" template
//  (EMAILJS_TEMPLATE_ID — the same one the admin OTP email and receipts use).
//  Its only placeholders are {{subject}} and {{ body }}, and its To field is {{email}}.
//
//  Needs these env vars set in the admin backend's Vercel project:
//    EMAILJS_SERVICE_ID
//    EMAILJS_TEMPLATE_ID
//    EMAILJS_PUBLIC_KEY
//    EMAILJS_PRIVATE_KEY
// ================================

// Shared sender for every email in this file.
// Never throws: returns { success, reason?, error? }.
const sendTransactionalEmail = async ({ label, toEmail, subject, text }) => {
  const missing = [
    ["EMAILJS_SERVICE_ID", process.env.EMAILJS_SERVICE_ID],
    ["EMAILJS_TEMPLATE_ID", process.env.EMAILJS_TEMPLATE_ID],
    ["EMAILJS_PUBLIC_KEY", process.env.EMAILJS_PUBLIC_KEY],
    ["EMAILJS_PRIVATE_KEY", process.env.EMAILJS_PRIVATE_KEY],
  ].filter(([, v]) => !v).map(([n]) => n);
  if (missing.length > 0) {
    const detail = `Missing required env var(s): ${missing.join(", ")}. Add these to the admin backend's Vercel project (Production/Preview/Development each need their own copy) and redeploy.`;
    console.error(`❌ ${label} email not sent — config problem:`, detail);
    return { success: false, reason: "config", error: detail };
  }

  try {
    await axios.post(
      "https://api.emailjs.com/api/v1.0/email/send",
      {
        service_id:  process.env.EMAILJS_SERVICE_ID,
        template_id: process.env.EMAILJS_TEMPLATE_ID,
        user_id:     process.env.EMAILJS_PUBLIC_KEY,
        accessToken: process.env.EMAILJS_PRIVATE_KEY,
        template_params: {
          // Same recipient aliases the customer backend sends, so it resolves
          // whichever variable the template's "To Email" box is bound to.
          email: toEmail, to_email: toEmail, user_email: toEmail, recipient_email: toEmail,
          subject, body: text,
        },
      },
      { headers: { "Content-Type": "application/json" } }
    );
    return { success: true };
  } catch (error) {
    const detail = error.response?.data || error.message;
    console.error(`❌ Failed to send ${label} email:`, detail);
    return { success: false, reason: "emailjs", error: detail };
  }
};

/**
 * Sends a driver's-license expiry notice (warning or already-expired) to a
 * Driver/Supervisor. Fire-and-forget from the caller's side — this returns
 * a { success, error? } shape rather than throwing, so one failed email
 * never breaks the rest of the nightly scan.
 *
 * @param {Object} params
 * @param {string} params.toEmail
 * @param {string} params.toName
 * @param {boolean} params.isExpired   - true = already expired, false = expiring soon
 * @param {number} params.daysLeft     - only meaningful when isExpired is false
 * @param {string} params.expiryDate   - human-readable date string for the email body
 */
export const sendLicenseExpiryEmail = async ({ toEmail, toName, isExpired, daysLeft, expiryDate }) => {
  const displayName = toName || "Team Member";
  const portalUrl = process.env.APP_URL || "http://localhost:3000";
  return sendTransactionalEmail({
    label: "License expiry",
    toEmail,
    subject: isExpired
      ? "Your driver's license has expired"
      : `Your driver's license expires in ${daysLeft} day(s)`,
    text:
      `Hi ${displayName},\n\n` +
      (isExpired
        ? `Your driver's license on file expired on ${expiryDate}. Please submit an updated license from your profile as soon as possible so an admin can review it.\n\n`
        : `Your driver's license on file expires on ${expiryDate} (${daysLeft} day(s) from now). Please submit an updated license from your profile before it expires.\n\n`) +
      `${portalUrl}\n\n` +
      `Best regards,\nARL Car Rental Team`,
  });
};

/**
 * Sends a customer the email counterpart to the "refund_processed" bell
 * notification. Used by staffRefundBooking()
 * (services/refundRequest/refundRequest.service.js) when a car being switched
 * to Maintenance/Inactive forces the cancellation + refund of one of its
 * upcoming bookings.
 *
 * @param {Object} params
 * @param {string} params.toEmail
 * @param {string} params.toName
 * @param {string} params.bookingID
 * @param {number} params.amount        - total refunded (online + manual)
 * @param {number} [params.manualAmount] - portion PayMongo can't return; staff
 *                                         still need to hand this back in person
 * @param {string} params.reason        - the reason staff typed when changing
 *                                         the car's status, shown to the
 *                                         customer so the cancellation isn't
 *                                         a mystery
 */
export const sendRefundEmail = async ({ toEmail, toName, bookingID, amount, manualAmount = 0, depositForfeited = 0, reason }) => {
  const peso = (n) => `₱${Number(n || 0).toLocaleString()}`;
  const displayName = toName || toEmail.split("@")[0];
  const hasManual = manualAmount > 0;
  return sendTransactionalEmail({
    label: "Refund",
    toEmail,
    subject: `Your booking ${bookingID || ""} was cancelled — refund approved`,
    text:
      `Hi ${displayName},\n\n` +
      `Your booking${bookingID ? ` (${bookingID})` : ""} has been cancelled and a refund of ${peso(amount)} has been approved.\n\n` +
      `Reason: ${reason || "Not specified"}\n\n` +
      (hasManual
        ? `${peso(amount - manualAmount)} will be returned through PayMongo, and ${peso(manualAmount)} will be handed back to you by our staff.\n\n`
        : `It will be returned through PayMongo.\n\n`) +
      `Please allow up to 24 hours for the refund to be processed. We'll notify you once it has been returned.\n\n` +
      (depositForfeited > 0
        ? `As our cancellation policy states, your ${peso(depositForfeited)} deposit is non-refundable and has been kept.\n\n`
        : "") +
      `We're sorry for the inconvenience.\n\n` +
      `Best regards,\nARL Car Rental Team`,
  });
};

// Sent after an archived customer is restored.
//   needsPasswordReset = false -> their login was only disabled, so it was switched back on with the SAME password.
//   needsPasswordReset = true  -> an older archive whose login was deleted: it was recreated WITHOUT a password, so they
//                                 must use "Forgot password" once before signing in.
// No link in the email on purpose.
// Never throws: returns { success, reason?, error? }.
export const sendAccountRestoredEmail = async ({ toEmail, toName, needsPasswordReset = true }) => {
  const displayName = toName || toEmail.split("@")[0];
  return sendTransactionalEmail({
    label: "Account restored",
    toEmail,
    subject: "Your ARL Car Rental account has been restored",
    text:
      `Hi ${displayName},\n\n` +
      `Your ARL Car Rental account has been restored.\n\n` +
      (needsPasswordReset
        ? `Before you can sign in, please reset your password: open the app, tap "Forgot password", ` +
          `and enter this email address. If you don't see the reset email, check your spam folder.\n\n`
        : `You can sign in again with your existing email and password.\n\n`) +
      `If you weren't expecting this, please contact us.\n\n` +
      `Best regards,\nARL Car Rental Team`,
  });
};

// Sent when staff press "Notify customer to pay" on a booking with a remaining balance -- the email
// counterpart to the "balance_reminder" bell notification (see notifyBalanceDue in payments.service.js).
// Never throws: returns { success, reason?, error? }.
export const sendBalanceReminderEmail = async ({ toEmail, toName, bookingID, balance }) => {
  const peso = (n) => `₱${Number(n || 0).toLocaleString()}`;
  const displayName = toName || toEmail.split("@")[0];
  return sendTransactionalEmail({
    label: "Balance reminder",
    toEmail,
    subject: `Reminder: please pay the remaining balance for booking ${bookingID || ""}`.trim(),
    text:
      `Hi ${displayName},\n\n` +
      `This is a friendly reminder that the remaining balance of ${peso(balance)} for your booking${bookingID ? ` (${bookingID})` : ""} is still unpaid.\n\n` +
      `You can pay it online through PayMongo: open My Bookings, tap your booking, then choose "Pay balance now". ` +
      `The vehicle can't be released at pickup until the balance is settled.\n\n` +
      `If you have already paid, or you plan to pay in store, please let our staff know.\n\n` +
      `Best regards,\nARL Car Rental Team`,
  });
};

// Sent when staff cancel a booking and NO money is being returned (cancel-only,
// or nothing had been paid).
export const sendCancellationEmail = async ({ toEmail, toName, bookingID, reason, refundNote = "" }) => {
  const displayName = toName || toEmail.split("@")[0];
  return sendTransactionalEmail({
    label: "Cancellation",
    toEmail,
    subject: `Your booking ${bookingID || ""} was cancelled`,
    text:
      `Hi ${displayName},\n\n` +
      `Your booking${bookingID ? ` (${bookingID})` : ""} has been cancelled.\n\n` +
      `Reason: ${reason || "Not specified"}\n\n` +
      (refundNote ? `${refundNote}\n\n` : "") +
      `If you have questions, please contact us.\n\n` +
      `Best regards,\nARL Car Rental Team`,
  });
};