import PDFDocument from "pdfkit";

export function buildInvoicePdfBuffer(booking) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 48 });
      const chunks = [];
      doc.on("data", (c) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      // Navy header banner
      doc.rect(0, 0, doc.page.width, 105).fill("#0b132b");
      doc.rect(0, 102, doc.page.width, 4).fill("#c9a227");

      doc
        .fillColor("#eab308")
        .fontSize(22)
        .font("Helvetica-Bold")
        .text("SmartHotel Grand Suites", 48, 30);

      doc
        .fillColor("#cbd5e1")
        .fontSize(10)
        .font("Helvetica")
        .text("Damoh Naka, Jabalpur, Madhya Pradesh, India", 48, 58)
        .text("Phone: +91 95890 18011  |  Email: 001stiwari9589@gmail.com", 48, 73);

      // Title & Status
      doc
        .fillColor("#0b132b")
        .fontSize(18)
        .font("Helvetica-Bold")
        .text("BOOKING INVOICE & CONFIRMATION", 48, 130);

      doc
        .fontSize(11)
        .font("Helvetica")
        .fillColor("#475569")
        .text(`Invoice / Booking Code: ${booking.code}`, 48, 156)
        .text(`Status: ${booking.status || "Confirmed"}`, 48, 173)
        .text(`Issued On: ${new Date().toLocaleDateString("en-IN")}`, 48, 190);

      // Congratulations box
      doc.roundedRect(48, 218, doc.page.width - 96, 52, 8).fillAndStroke("#faf8f4", "#c9a227");
      doc
        .fillColor("#0b132b")
        .fontSize(11)
        .font("Helvetica-Bold")
        .text(`Congratulations, ${booking.name}!`, 62, 230);
      doc
        .fillColor("#475569")
        .fontSize(10)
        .font("Helvetica")
        .text(
          "Your room reservation at SmartHotel Grand Suites is confirmed. Please present this invoice at check-in.",
          62,
          246,
          { width: doc.page.width - 124 }
        );

      // Guest & Stay table
      const startY = 294;
      const rows = [
        ["Guest Name", booking.name],
        ["Mobile Number", booking.phone],
        ["Email Address", booking.email],
        ["Room Category", booking.roomName],
        ["Check-In Date", `${booking.checkIn} (2:00 PM)`],
        ["Check-Out Date", `${booking.checkOut} (11:00 AM)`],
        ["Guests & Nights", `${booking.guests} Guest(s) • ${booking.nights} Night(s)`],
      ];

      let y = startY;
      rows.forEach(([label, val], idx) => {
        if (idx % 2 === 0) {
          doc.rect(48, y, doc.page.width - 96, 26).fill("#f8fafc");
        }
        doc
          .fillColor("#64748b")
          .fontSize(10)
          .font("Helvetica-Bold")
          .text(label, 60, y + 8);
        doc
          .fillColor("#0f172a")
          .fontSize(10)
          .font("Helvetica")
          .text(String(val), 230, y + 8);
        y += 26;
      });

      // Total bar
      y += 14;
      doc.roundedRect(48, y, doc.page.width - 96, 44, 8).fill("#0b132b");
      doc
        .fillColor("#ffffff")
        .fontSize(12)
        .font("Helvetica-Bold")
        .text(`Total Payable Tariff (${booking.nights} Night${booking.nights > 1 ? "s" : ""})`, 64, y + 15);
      doc
        .fillColor("#eab308")
        .fontSize(15)
        .font("Helvetica-Bold")
        .text(`Rs. ${Number(booking.total).toLocaleString("en-IN")}`, 0, y + 14, {
          align: "right",
          width: doc.page.width - 64,
        });

      // Footer note
      doc
        .fillColor("#64748b")
        .fontSize(9)
        .font("Helvetica")
        .text(
          "Thank you for choosing SmartHotel Grand Suites. Standard check-in is 2:00 PM and check-out is 11:00 AM. Valid government photo ID is required at check-in.",
          48,
          y + 70,
          { width: doc.page.width - 96, align: "center" }
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
